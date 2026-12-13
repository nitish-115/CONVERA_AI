"""
Public try-it endpoint for the landing page. No account needed, so it is rate limited per IP.
Streams server-sent events: step / sources / token / done / error.
Needs GROQ_API_KEY (console.groq.com) or GEMINI_API_KEY (aistudio.google.com), both free. Sources come from free APIs (Wikipedia, OpenAlex),
or Tavily when TAVILY_API_KEY is set.
"""

import asyncio
import json
import re
import time
from collections import defaultdict, deque
from typing import AsyncIterator, Deque, Dict, List

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.config import get_settings
from app.services import free_search, groq_client
from app.security.middleware import client_ip
from app.security.validation import PROMPT_INJECTION_PATTERNS

router = APIRouter()

_hits: Dict[str, Deque[float]] = defaultdict(deque)


def _check_rate(ip: str) -> None:
    limit = get_settings().try_demo_limit_per_hour
    now = time.time()
    q = _hits[ip]
    while q and now - q[0] > 3600:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, f"Demo limit reached ({limit} questions per hour). Sign up to keep researching.")
    q.append(now)


class TryRequest(BaseModel):
    question: str = Field(min_length=5, max_length=300)


def _sse(obj: dict) -> str:
    return f"data: {json.dumps(obj, ensure_ascii=False)}\n\n"


def _blocked(q: str) -> bool:
    return any(re.search(p, q, re.I) for p in PROMPT_INJECTION_PATTERNS)


async def run_pipeline(question: str) -> AsyncIterator[str]:
    try:
        # 1 Planner
        yield _sse({"type": "step", "i": 0, "state": "start"})
        plan = await groq_client.chat_json(
            [
                {"role": "system", "content": 'You are a research planner. Reply with JSON: {"sub_questions": [3 or 4 short, specific search queries]}.'},
                {"role": "user", "content": question},
            ],
            max_tokens=1500,
        )
        subs = [str(s)[:120] for s in plan.get("sub_questions", [])][:4] or [question]
        yield _sse({"type": "step", "i": 0, "state": "done", "text": f"Split the question into {len(subs)} sub-tasks", "items": subs})

        # 2 Web + 3 Academic in parallel
        yield _sse({"type": "step", "i": 1, "state": "start"})
        yield _sse({"type": "step", "i": 2, "state": "start"})
        web_res, paper_res = await asyncio.gather(
            asyncio.gather(*[free_search.web_search(s, 2) for s in subs], return_exceptions=True),
            asyncio.gather(*[free_search.paper_search(s, 2) for s in subs[:3]], return_exceptions=True),
        )
        sources: List[dict] = []
        seen = set()
        for group in (web_res, paper_res):
            for res in group:
                if isinstance(res, Exception):
                    continue
                for s in res:
                    if s["url"] and s["url"] not in seen:
                        seen.add(s["url"])
                        sources.append(s)
        sources = sources[:12]
        for n, s in enumerate(sources, 1):
            s["n"] = n
        web = [s for s in sources if s["kind"] == "web"]
        papers = [s for s in sources if s["kind"] == "paper"]
        yield _sse({"type": "step", "i": 1, "state": "done", "text": f"Read {len(web)} web sources"})
        yield _sse({"type": "step", "i": 2, "state": "done", "text": f"Found {len(papers)} scholarly papers"})
        yield _sse({"type": "sources", "sources": [{k: s[k] for k in ("n", "title", "url", "kind")} for s in sources]})

        has_sources = bool(sources)
        ctx = "\n\n".join(f"[{s['n']}] {s['title']}\n{s['snippet']}" for s in sources)

        # 4 Analyst + 5 Verifier
        yield _sse({"type": "step", "i": 3, "state": "start"})
        claims: List[dict] = []
        if has_sources:
            data = await groq_client.chat_json(
                [
                    {"role": "system", "content": 'Extract up to 8 factual claims that help answer the question, only from the sources given. JSON: {"claims":[{"text":"...","sources":[1,2]}]}'},
                    {"role": "user", "content": f"Question: {question}\n\nSources:\n{ctx}"},
                ],
                max_tokens=3000,
            )
            claims = [c for c in data.get("claims", []) if isinstance(c, dict) and c.get("text")][:8]
        yield _sse({"type": "step", "i": 3, "state": "done", "text": f"Extracted {len(claims)} claims"})

        yield _sse({"type": "step", "i": 4, "state": "start"})
        verified = unverified = 0
        for c in claims:
            n = len({x for x in c.get("sources", []) if isinstance(x, int) and 1 <= x <= len(sources)})
            c["status"] = "supported" if n >= 2 else "single-source"
            verified += n >= 2
            unverified += n < 2
        yield _sse({"type": "claims", "claims": claims})
        yield _sse({"type": "step", "i": 4, "state": "done", "text": f"{verified} claims backed by 2+ sources, {unverified} by a single source"})

        # 6 Writer (streamed)
        yield _sse({"type": "step", "i": 5, "state": "start"})
        claim_txt = "\n".join(f"- {c['text']} (sources {c.get('sources')}, {c['status']})" for c in claims)
        if has_sources:
            sys_p = (
                "You are the Writer agent of a research platform. Write a complete, well structured report of 350 to 500 words "
                "in Markdown with these sections: ## Summary, ## Key findings (bullets), ## Conflicts and gaps, ## Limitations. "
                "Cite sources inline as [n] using ONLY the numbers given. Do not add certainty tags to sentences. In Limitations, say once which findings rest on a single source. "
                "Write full paragraphs under each heading, not one-liners. Never invent sources, numbers or quotes."
            )
            user_p = f"Question: {question}\n\nSources:\n{ctx}\n\nClaims:\n{claim_txt}"
        else:
            sys_p = (
                "You are the Writer agent. No external sources could be fetched. Write a complete report of 350 to 500 words in Markdown "
                "with sections ## Summary, ## Key findings, ## Conflicts and gaps, ## Limitations. State clearly at the top that this is "
                "from the model's general knowledge with no cited sources. Do not invent citations."
            )
            user_p = question
        async for tok in groq_client.stream([{"role": "system", "content": sys_p}, {"role": "user", "content": user_p}], max_tokens=3000):
            yield _sse({"type": "token", "text": tok})
        yield _sse({"type": "step", "i": 5, "state": "done", "text": "Report written"})
        yield _sse({"type": "done", "sources": len(sources), "claims": len(claims), "cited": has_sources})
    except groq_client.GroqError as e:
        print("AI error:", e)
        yield _sse({"type": "error", "message": "The AI service is not available right now." if "not set" in str(e) else "The AI service returned an error. Try again in a moment."})
    except Exception:
        __import__("traceback").print_exc()
        yield _sse({"type": "error", "message": "Something went wrong while researching. Try again."})


@router.get("/status")
async def status():
    s = get_settings()
    return {"live": bool(s.groq_api_key or s.gemini_api_key)}


@router.post("/research")
async def research(body: TryRequest, request: Request):
    st = get_settings()
    if not (st.groq_api_key or st.gemini_api_key):
        raise HTTPException(503, "Live demo is not configured. Set GROQ_API_KEY or GEMINI_API_KEY on the server.")
    if _blocked(body.question):
        raise HTTPException(400, "That question cannot be processed.")
    _check_rate(client_ip(request))
    return StreamingResponse(
        run_pipeline(body.question.strip()),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )