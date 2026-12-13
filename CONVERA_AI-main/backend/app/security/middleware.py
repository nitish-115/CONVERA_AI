"""
CONVERA AI — HTTP hardening middleware.

* SecurityHeadersMiddleware: nosniff, frame deny, referrer policy, permissions policy,
  a locked-down CSP for API responses, HSTS (when served over https) and no-store on API data.
* BodySizeLimitMiddleware: rejects oversized request bodies early (413).
* RateLimitMiddleware: per-IP sliding window (default RATE_LIMIT_PER_MINUTE) with 429 + Retry-After.
"""

import time
from collections import defaultdict, deque
from typing import Deque, Dict

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.config import get_settings


def client_ip(request: Request) -> str:
    """Client IP. X-Forwarded-For is only trusted when TRUST_PROXY_HEADERS=true (behind your own proxy)."""
    if get_settings().trust_proxy_headers:
        fwd = request.headers.get("x-forwarded-for", "")
        if fwd:
            return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        h = response.headers
        h["X-Content-Type-Options"] = "nosniff"
        h["X-Frame-Options"] = "DENY"
        h["Referrer-Policy"] = "no-referrer"
        h["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()"
        h["Cross-Origin-Opener-Policy"] = "same-origin"
        h["Cross-Origin-Resource-Policy"] = "same-site"
        path = request.url.path
        if not (path.startswith("/docs") or path.startswith("/redoc")):
            h["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        if request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https":
            h["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        if "cache-control" not in h:
            h["Cache-Control"] = "no-store"
        return response


class BodySizeLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        s = get_settings()
        # file uploads get their own (larger) limit; everything else is small JSON
        limit = (s.max_upload_size_mb * 1024 * 1024 + 65536) if "upload" in request.url.path else s.max_json_body_kb * 1024
        cl = request.headers.get("content-length")
        if cl and cl.isdigit() and int(cl) > limit:
            return JSONResponse({"detail": "Request too large."}, status_code=413)
        return await call_next(request)


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        if request.url.path == "/health" or request.method == "OPTIONS":
            return await call_next(request)
        limit = get_settings().rate_limit_per_minute
        ip = client_ip(request)
        now = time.time()
        q = self._hits[ip]
        while q and now - q[0] > 60:
            q.popleft()
        if len(q) >= limit:
            retry = max(1, int(60 - (now - q[0])))
            return JSONResponse(
                {"detail": "Too many requests. Please slow down."},
                status_code=429,
                headers={"Retry-After": str(retry)},
            )
        q.append(now)
        if len(self._hits) > 10000:  # keep memory bounded
            for k in [k for k, v in self._hits.items() if not v or now - v[-1] > 60]:
                self._hits.pop(k, None)
        return await call_next(request)
