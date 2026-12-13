// ─────────────────────────────────────────────────────────────────────────
// CONVERA AI — Authentication Service Interface
//
// This interface abstracts the authentication backend. The frontend talks
// only to this interface — it never imports Supabase or calls fetch()
// directly in page components. Swapping from Supabase Auth to the FastAPI
// JWT backend only requires writing a new implementation of this interface
// and changing the factory in authService.ts. No page code changes needed.
// ─────────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string;
}

export interface AuthResult {
  session: AuthSession | null;
  error: string | null;
}

export interface IAuthService {
  /** Get the current session, or null if not signed in. */
  getSession(): Promise<AuthSession | null>;

  /** Subscribe to session changes. Returns an unsubscribe function. */
  onSessionChange(callback: (session: AuthSession | null) => void): () => void;

  /** Sign in with email + password. Returns error string on failure. */
  signIn(email: string, password: string, remember: boolean): Promise<AuthResult>;

  /** Create a new account. Returns error string on failure. */
  signUp(name: string, email: string, password: string): Promise<AuthResult>;

  /** Send a password reset email. Returns error string on failure. */
  resetPassword(email: string): Promise<{ error: string | null }>;

  /** Sign out and clear the session. */
  signOut(): Promise<void>;
}
