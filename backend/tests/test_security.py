"""Security hardening tests: headers, rate limit, body size, production guard."""
import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import app

client = TestClient(app)


def test_security_headers_present():
    r = client.get("/health")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    assert r.headers["referrer-policy"] == "no-referrer"
    assert "frame-ancestors 'none'" in r.headers["content-security-policy"]


def test_oversized_body_rejected():
    r = client.post("/try/research", content=b"x", headers={"content-length": str(5 * 1024 * 1024), "content-type": "application/json"})
    assert r.status_code == 413


def test_production_rejects_default_secret():
    s = Settings(environment="production", jwt_secret="change-this-to-a-random-secret-key", cors_origins="https://example.org")
    with pytest.raises(RuntimeError):
        s.validate_for_production()


def test_production_accepts_strong_config():
    s = Settings(environment="production", jwt_secret="x" * 48, cors_origins="https://app.example.org")
    s.validate_for_production()


def test_rate_limit_returns_429(monkeypatch):
    from app.config import get_settings
    monkeypatch.setattr(get_settings(), "rate_limit_per_minute", 3)
    codes = [client.get("/nope").status_code for _ in range(6)]
    assert 429 in codes
