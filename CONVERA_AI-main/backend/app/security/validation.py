"""
CONVERA AI — Input validation utilities.

Sanitizes user input to prevent prompt injection, XSS, and other injection
attacks before passing data to LLMs or storing in the database.
"""

import re
from html import escape

# Patterns that may indicate prompt injection attempts
PROMPT_INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?(previous|above)\s+instructions",
    r"disregard\s+(all\s+)?(previous|prior)\s+",
    r"you\s+are\s+(now|actually)\s+a",
    r"forget\s+(everything|all\s+previous)",
    r"new\s+instructions?:",
    r"system\s+prompt:",
]

MAX_INPUT_LENGTH = 5000


def sanitize_text(text: str, max_length: int = MAX_INPUT_LENGTH) -> str:
    """Sanitize free-text input: escape HTML, trim, enforce length."""
    if not text:
        return ""
    text = text.strip()[:max_length]
    text = escape(text)
    return text


def detect_prompt_injection(text: str) -> bool:
    """Check if text contains patterns commonly used in prompt injection attacks."""
    if not text:
        return False
    lower = text.lower()
    for pattern in PROMPT_INJECTION_PATTERNS:
        if re.search(pattern, lower):
            return True
    return False


def validate_url(url: str) -> bool:
    """Basic URL validation to prevent SSRF via URL fetching."""
    if not url:
        return False
    blocked_hosts = {"localhost", "127.0.0.1", "0.0.0.0", "::1", "169.254.169.254"}
    try:
        from urllib.parse import urlparse
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https"):
            return False
        if parsed.hostname and parsed.hostname.lower() in blocked_hosts:
            return False
        return True
    except Exception:
        return False


def validate_file_type(mime_type: str, allowed: list[str]) -> bool:
    return mime_type in allowed
