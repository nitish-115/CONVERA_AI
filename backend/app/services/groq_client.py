"""Small async client for OpenAI-compatible chat APIs: Groq or Google Gemini (both have free tiers).

Provider is chosen by TRY_LLM_PROVIDER: "groq", "gemini", or "auto" (Groq if its key is set, else Gemini).
"""

import json
from typing import AsyncIterator, List

import httpx

from app.config import get_settings

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"


class GroqError(RuntimeError):
    pass


def _provider() -> tuple[str, str, str, str]:
    """Returns (name, url, key, model) for the configured provider."""
    s = get_settings()
    want = s.try_llm_provider.lower()
    if want == "auto":
        want = "groq" if s.groq_api_key else "gemini"
    if want == "gemini":
        if not s.gemini_api_key:
            raise GroqError("GEMINI_API_KEY is not set")
        return "Gemini", GEMINI_URL, s.gemini_api_key, s.gemini_model
    if not s.groq_api_key:
        raise GroqError("GROQ_API_KEY is not set")
    return "Groq", GROQ_URL, s.groq_api_key, s.groq_model


def _headers(key: str) -> dict:
    return {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}


async def chat(messages: List[dict], max_tokens: int = 900, temperature: float = 0.2, json_mode: bool = False) -> str:
    name, url, key, model = _provider()
    body = {
        "model": model,
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": temperature,
    }
    if json_mode:
        body["response_format"] = {"type": "json_object"}
    async with httpx.AsyncClient(timeout=40) as c:
        r = await c.post(url, headers=_headers(key), json=body)
    if r.status_code != 200:
        raise GroqError(f"{name} returned {r.status_code}")
    return r.json()["choices"][0]["message"]["content"]


async def chat_json(messages: List[dict], max_tokens: int = 900) -> dict:
    text = await chat(messages, max_tokens=max_tokens, json_mode=True)
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        raise GroqError("Model did not return valid JSON") from e


async def stream(messages: List[dict], max_tokens: int = 1100, temperature: float = 0.3) -> AsyncIterator[str]:
    name, url, key, model = _provider()
    body = {
        "model": model,
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": temperature,
        "stream": True,
    }
    async with httpx.AsyncClient(timeout=60) as c:
        async with c.stream("POST", url, headers=_headers(key), json=body) as r:
            if r.status_code != 200:
                raise GroqError(f"{name} returned {r.status_code}")
            async for line in r.aiter_lines():
                if not line.startswith("data: "):
                    continue
                data = line[6:]
                if data.strip() == "[DONE]":
                    return
                try:
                    delta = json.loads(data)["choices"][0]["delta"].get("content")
                except (json.JSONDecodeError, KeyError, IndexError):
                    continue
                if delta:
                    yield delta
