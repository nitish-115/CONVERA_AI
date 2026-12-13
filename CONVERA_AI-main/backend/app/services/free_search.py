"""
Free source lookup for the public try-it demo. No keys needed:
  - Wikipedia for background and the open web (Tavily is used instead when TAVILY_API_KEY is set)
  - OpenAlex for scholarly papers
"""

import re
from typing import List

import httpx

from app.config import get_settings

UA = {"User-Agent": "ConveraAI-demo/0.1 (research demo)"}


def _clean(text: str, limit: int = 600) -> str:
    text = re.sub(r"<[^>]+>", "", text or "")
    return re.sub(r"\s+", " ", text).strip()[:limit]


async def web_search(query: str, n: int = 3) -> List[dict]:
    key = get_settings().tavily_api_key
    async with httpx.AsyncClient(timeout=15, headers=UA) as c:
        if key:
            r = await c.post(
                "https://api.tavily.com/search",
                json={"api_key": key, "query": query, "max_results": n, "search_depth": "basic"},
            )
            if r.status_code == 200:
                return [
                    {"title": x["title"], "url": x["url"], "snippet": _clean(x.get("content", "")), "kind": "web"}
                    for x in r.json().get("results", [])
                ]
        r = await c.get(
            "https://en.wikipedia.org/w/api.php",
            params={"action": "query", "list": "search", "srsearch": query, "srlimit": n, "format": "json"},
        )
        if r.status_code != 200:
            return []
        out = []
        for hit in r.json().get("query", {}).get("search", []):
            title = hit["title"]
            out.append(
                {
                    "title": f"{title} (Wikipedia)",
                    "url": "https://en.wikipedia.org/wiki/" + title.replace(" ", "_"),
                    "snippet": _clean(hit.get("snippet", "")),
                    "kind": "web",
                }
            )
        return out


def _abstract(inv: dict) -> str:
    if not inv:
        return ""
    words = {}
    for w, pos in inv.items():
        for p in pos:
            words[p] = w
    return " ".join(words[k] for k in sorted(words))


async def paper_search(query: str, n: int = 3) -> List[dict]:
    async with httpx.AsyncClient(timeout=15, headers=UA) as c:
        r = await c.get(
            "https://api.openalex.org/works",
            params={"search": query, "per-page": n, "select": "title,doi,publication_year,abstract_inverted_index,id"},
        )
    if r.status_code != 200:
        return []
    out = []
    for w in r.json().get("results", []):
        snippet = _clean(_abstract(w.get("abstract_inverted_index") or {}))
        if not snippet:
            continue
        out.append(
            {
                "title": f"{w.get('title')} ({w.get('publication_year')})",
                "url": w.get("doi") or w.get("id"),
                "snippet": snippet,
                "kind": "paper",
            }
        )
    return out
