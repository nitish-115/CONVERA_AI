import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getAuthService } from '@/services/auth/authService';
import type { AuthUser, IAuthService } from '@/services/auth/authService';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string, remember: boolean) => Promise<{ error: string | null }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error: string | null }>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const service: IAuthService = getAuthService();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub: (() => void) | undefined;

    (async () => {
      const session = await service.getSession();
      setUser(session?.user ?? null);
      setLoading(false);

      unsub = service.onSessionChange((s) => {
        setUser(s?.user ?? null);
        setLoading(false);
      });
    })();

    return () => unsub?.();
  }, [service]);

  const value: AuthContextValue = {
    user,
    loading,
    async signIn(email, password, remember) {
      const { session, error } = await service.signIn(email, password, remember);
      if (!error && session) setUser(session.user);
      return { error };
    },
    async signUp(name, email, password) {
      const { session, error } = await service.signUp(name, email, password);
      if (!error && session) setUser(session.user);
      return { error };
    },
    async resetPassword(email) {
      return service.resetPassword(email);
    },
    async signOut() {
      await service.signOut();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
