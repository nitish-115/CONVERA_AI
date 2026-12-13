// ─────────────────────────────────────────────────────────────────────────
// CONVERA AI — Supabase Auth Service Implementation
//
// Implements IAuthService using Supabase Auth. This is the live auth backend
// used by the frontend today. When the FastAPI JWT backend is connected,
// create a FastApiAuthService implementing the same IAuthService interface
// and switch the factory in authService.ts — zero page-level changes.
// ─────────────────────────────────────────────────────────────────────────

import { supabase } from '@/lib/supabase';
import type {
  AuthResult,
  AuthSession,
  AuthUser,
  IAuthService,
} from './types';

function mapUser(u: {
  id: string;
  email: string | undefined;
  user_metadata?: { name?: string } | null;
}): AuthUser {
  return {
    id: u.id,
    email: u.email ?? '',
    name: u.user_metadata?.name ?? '',
  };
}

export class SupabaseAuthService implements IAuthService {
  async getSession(): Promise<AuthSession | null> {
    const { data } = await supabase.auth.getSession();
    if (!data.session?.user) return null;
    return {
      user: mapUser(data.session.user),
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    };
  }

  onSessionChange(callback: (session: AuthSession | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, sbSession) => {
      if (!sbSession?.user) {
        callback(null);
        return;
      }
      callback({
        user: mapUser(sbSession.user),
        accessToken: sbSession.access_token,
        refreshToken: sbSession.refresh_token,
      });
    });
    return () => data.subscription.unsubscribe();
  }

  async signIn(email: string, password: string, _remember: boolean): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { session: null, error: error.message };
    if (!data.session?.user) return { session: null, error: 'No session returned.' };
    return {
      session: {
        user: mapUser(data.session.user),
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
      },
      error: null,
    };
  }

  async signUp(name: string, email: string, password: string): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { session: null, error: error.message };
    if (!data.session?.user) {
      // Email confirmation may be required — treat as success but no session.
      return { session: null, error: null };
    }
    return {
      session: {
        user: mapUser(data.session.user),
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
      },
      error: null,
    };
  }

  async resetPassword(email: string): Promise<{ error: string | null }> {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error: error?.message ?? null };
  }

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  }
}
