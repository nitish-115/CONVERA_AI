"""CONVERA AI — API health and auth tests."""

from app.security.auth import hash_password, verify_password


def test_password_hashing():
    """Password hashing and verification work correctly."""
    hashed = hash_password("test_password_123")
    assert hashed != "test_password_123"
    assert verify_password("test_password_123", hashed)
    assert not verify_password("wrong_password", hashed)


def test_health_check(client):
    """Health endpoint returns 200."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
