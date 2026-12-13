// ─────────────────────────────────────────────────────────────────────────
// CONVERA AI — Auth Service Factory
//
// Returns the active IAuthService implementation. Today this is Supabase.
// To switch to the FastAPI JWT backend:
//
//   1. Implement FastApiAuthService in ./FastApiAuthService.ts
//   2. Change the line below to `return new FastApiAuthService()`
//   3. Done — no page or context code changes required.
//
// The backend auth endpoints (POST /auth/register, /auth/login, /auth/refresh,
// /auth/logout) are already defined in backend/app/api/auth.py with JWT +
// Argon2 + refresh token rotation. The frontend contract matches exactly.
// ─────────────────────────────────────────────────────────────────────────

import type { IAuthService } from './types';
import { SupabaseAuthService } from './SupabaseAuthService';

let instance: IAuthService | null = null;

export function getAuthService(): IAuthService {
  if (!instance) {
    instance = new SupabaseAuthService();
  }
  return instance;
}

export type { IAuthService, AuthUser, AuthSession, AuthResult } from './types';
