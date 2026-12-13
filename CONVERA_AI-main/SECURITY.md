# CONVERA AI — Security Documentation

## Overview

CONVERA AI is built with a security-first architecture. This document
describes the security measures implemented across the application and
outlines the threat model.

## Authentication & Authorization

- **Password hashing**: Argon2 via `passlib` — industry-standard memory-hard KDF.
- **JWT tokens**: Short-lived access tokens (30 min) + rotating refresh tokens (7 days).
- **Refresh token rotation**: Each refresh exchange revokes the old token and issues a new pair.
- **Session management**: Refresh tokens are hashed before storage (SHA-256) and tracked per-user.
- **Row Level Security**: Every database table has RLS enabled with ownership-scoped policies.
  Users can only access their own research projects and child records (sources, claims, activities, reports).
- **Protected routes**: Frontend redirects unauthenticated users to login.
  Backend validates JWT on every request to protected endpoints.

## Input Validation & Injection Prevention

- **SQL injection**: SQLAlchemy ORM with parameterized queries — no raw SQL.
- **XSS prevention**: React's built-in escaping + HTML entity encoding via `sanitize_text()`.
- **Prompt injection**: `detect_prompt_injection()` screens user inputs before LLM calls.
- **Input validation**: Pydantic schemas enforce type, length, and format constraints on every API request.
- **URL validation**: `validate_url()` blocks internal/private IPs to prevent SSRF.

## API Security

- **CORS**: Restricted to configured origins only (`CORS_ORIGINS` env var).
- **Rate limiting**: Per-IP sliding window on every endpoint (`RATE_LIMIT_PER_MINUTE`, default 60, returns 429 + Retry-After). The public demo has its own hourly limit.
- **Request size limits**: JSON bodies over `MAX_JSON_BODY_KB` (256 KB) are rejected with 413; uploads use `MAX_UPLOAD_SIZE_MB`.
- **Production guard**: with `ENVIRONMENT=production` the API refuses to start with a weak/default `JWT_SECRET` or localhost/wildcard CORS, and `/docs` is disabled.
- **Proxy headers**: `X-Forwarded-For` is trusted only when `TRUST_PROXY_HEADERS=true`.
- **Error responses**: Generic error messages — no stack traces or internal details exposed to clients.
- **Security headers**: Set by middleware on every API response (HSTS on https, nosniff, frame deny, no-referrer, permissions policy, CSP, no-store). The frontend nginx config adds a strict Content-Security-Policy (no inline scripts), HSTS and the same headers.
- **Passwords**: minimum 12 characters with lower, upper and a number.
- **Privacy**: `/privacy` and `/terms` pages describe exactly what is stored; no ad cookies or third-party analytics.
- **File uploads**: Type and size validation (configurable max size, allowlisted MIME types).
- **HTTP status codes**: Proper codes for all error states (401, 403, 404, 409, 413, 415, 422, 500).

## Secrets Management

- **No secrets in frontend**: API keys for LLM providers are server-side only.
- **Environment variables**: All secrets loaded from `.env` — never committed to git.
- **No secrets in logs**: Sensitive data is never logged.
- **Provider configuration UI**: The settings page shows provider status but never
  accepts API keys in the browser — keys are set via server-side environment.

## Agent & LLM Security

- **Tool permission boundaries**: Agents operate within defined scopes — no arbitrary code execution.
- **Timeout limits**: Each agent has a configurable timeout (default 120s).
- **Retry limits**: Maximum research iterations enforced (default 5).
- **Token/cost limits**: `MAX_TOKENS_PER_AGENT` caps per-agent LLM usage.
- **Outbound fetch allowlist**: URL fetching validates destinations against blocked hosts.

## Audit Logging

- Sensitive actions (auth, research deletion, file uploads) are logged to `audit_logs`.
- Logs include user ID, action, resource type/ID, and metadata.
- Users can view their own audit logs; the full trail is available to admins.

## Data Isolation

- **Multi-tenant**: Each user's research data is isolated via `user_id` foreign keys and RLS policies.
- **Ownership checks**: Backend verifies ownership on every project-scoped request.
- **Cascade deletes**: Deleting a project removes all associated sources, claims, activities, and reports.

## Recommendations for Production

1. Enable HTTPS/TLS termination at the load balancer or reverse proxy.
2. Set up monitoring and alerting for rate limit violations and auth failures.
3. Use a secrets manager (AWS Secrets Manager, HashiCorp Vault) for production keys.
4. Regularly rotate JWT signing keys.
5. Run security linters (Bandit for Python, ESLint security plugin for frontend).
6. Enable database connection pooling and set appropriate pool sizes.
7. Consider adding a WAF (Web Application Firewall) for production traffic.

## Reporting Vulnerabilities

If you discover a security vulnerability, please report it responsibly.
Do not open a public GitHub issue. Contact the project maintainers directly.
