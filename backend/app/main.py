"""
CONVERA AI — FastAPI application entry point.

Defines the main FastAPI app, includes routers, middleware, and startup/shutdown
lifecycle events.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.api import auth, research, users, try_demo
from app.security.middleware import BodySizeLimitMiddleware, RateLimitMiddleware, SecurityHeadersMiddleware

settings = get_settings()
if settings.is_production:
    settings.validate_for_production()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown."""
    # Startup: initialize database tables, vector store, etc.
    # In production, use Alembic migrations instead of create_all.
    from app.database import Base, engine
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown: cleanup resources


app = FastAPI(
    title="CONVERA AI API",
    description="Adaptive Multi-Agent Autonomous Research Platform",
    version="0.1.0",
    lifespan=lifespan,
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
    openapi_url=None if settings.is_production else "/openapi.json",
)

# ── Middleware ────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
    max_age=600,
)
# Added last = runs first: rate limit and size checks happen before any work is done.
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(BodySizeLimitMiddleware)
app.add_middleware(RateLimitMiddleware)

# ── Routers ───────────────────────────────────────────────────────────────
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(research.router, prefix="/research", tags=["research"])
app.include_router(try_demo.router, prefix="/try", tags=["try-demo"])
# WebSocket router is mounted at the app level (not prefixed)
app.include_router(research.ws_router, tags=["websocket"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "CONVERA AI"}
