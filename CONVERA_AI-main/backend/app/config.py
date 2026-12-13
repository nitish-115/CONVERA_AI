"""
CONVERA AI — Application configuration.

All settings are loaded from environment variables with sensible defaults
for local development. In production, set these via the deployment platform's
environment management (never hardcode secrets).
"""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Environment: "development" or "production". Production refuses weak secrets and hides /docs.
    environment: str = "development"
    trust_proxy_headers: bool = False
    max_json_body_kb: int = 256

    # Database
    database_url: str = "postgresql://user:password@localhost:5432/convera"

    # JWT
    jwt_secret: str = "change-this-to-a-random-secret-key"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    jwt_refresh_token_expire_days: int = 7

    # LLM Providers
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    google_api_key: str = ""
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    tavily_api_key: str = ""
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.6-flash"
    try_llm_provider: str = "auto"  # groq | gemini | auto
    llm_provider: str = "openai"
    llm_model: str = "gpt-4o"

    # Vector DB
    vector_db_path: str = "./data/chroma"

    # CORS
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # Public try-it demo
    try_demo_limit_per_hour: int = 8

    # Rate limiting
    rate_limit_per_minute: int = 60

    # File uploads
    max_upload_size_mb: int = 20
    allowed_upload_types: str = (
        "application/pdf,text/plain,text/markdown,"
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )

    # Agent execution
    max_research_iterations: int = 5
    agent_timeout_seconds: int = 120
    max_tokens_per_agent: int = 50000

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"

    def validate_for_production(self) -> None:
        """Fail fast on unsafe production config instead of running with it."""
        problems = []
        if self.jwt_secret in ("change-this-to-a-random-secret-key", "") or len(self.jwt_secret) < 32:
            problems.append("JWT_SECRET must be a random string of at least 32 characters")
        if "*" in self.cors_origin_list:
            problems.append("CORS_ORIGINS must list exact origins, not *")
        if any(o.startswith("http://localhost") for o in self.cors_origin_list):
            problems.append("CORS_ORIGINS still contains localhost")
        if problems:
            raise RuntimeError("Unsafe production configuration: " + "; ".join(problems))

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def allowed_upload_types_list(self) -> List[str]:
        return [t.strip() for t in self.allowed_upload_types.split(",") if t.strip()]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache
def get_settings() -> Settings:
    """Cached settings singleton."""
    return Settings()
