import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { ApiError, apiRequest } from '@/lib/api';

import { getGoogleIdToken, getGoogleIdTokenSilently, signOutOfGoogle } from './google';
import { clearSession, loadSession, saveSession } from './session-storage';
import type { Session, SignInResponse, User } from './types';

type AuthState =
  | { status: 'loading'; session: null }
  | { status: 'signedOut'; session: null }
  | { status: 'signedIn'; session: Session };

type AuthContextValue = {
  status: AuthState['status'];
  user: User | null;
  /** Session token for `Authorization: Bearer`. */
  token: string | null;
  /** Resolves `true` when signed in, `false` if the user cancelled. Throws on errors. */
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function exchangeGoogleToken(idToken: string): Promise<Session> {
  const { token, expiresAt, user } = await apiRequest<SignInResponse>('/auth/google', {
    method: 'POST',
    body: { idToken },
  });
  const session = { token, expiresAt, user };
  await saveSession(session);
  return session;
}

/**
 * Restores the saved session on launch:
 * 1. Saved token still valid (`GET /auth/me`) → signed in, with a fresh user.
 * 2. Rejected (401) → try a silent Google sign-in for a new session (the backend
 *    has no refresh tokens; see its README).
 * 3. Server unreachable → stay signed in with the saved session, so the app opens offline.
 */
async function restoreSession(): Promise<Session | null> {
  const saved = await loadSession();
  if (!saved) return null;

  try {
    const { user } = await apiRequest<{ user: User }>('/auth/me', { token: saved.token });
    const session = { ...saved, user };
    await saveSession(session);
    return session;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await clearSession();
      const idToken = await getGoogleIdTokenSilently();
      if (!idToken) return null;
      try {
        return await exchangeGoogleToken(idToken);
      } catch {
        return null;
      }
    }
    return saved;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', session: null });

  useEffect(() => {
    let cancelled = false;
    restoreSession()
      .catch(() => null)
      .then((session) => {
        if (cancelled) return;
        setState(session ? { status: 'signedIn', session } : { status: 'signedOut', session: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const idToken = await getGoogleIdToken();
    if (!idToken) return false;
    const session = await exchangeGoogleToken(idToken);
    setState({ status: 'signedIn', session });
    return true;
  }, []);

  const signOut = useCallback(async () => {
    const token = state.session?.token;
    setState({ status: 'signedOut', session: null });
    await clearSession();
    await signOutOfGoogle();
    if (token) {
      // Best effort: the session is already gone on this device.
      await apiRequest('/auth/logout', { method: 'POST', token }).catch(() => {});
    }
  }, [state.session?.token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.session?.user ?? null,
      token: state.session?.token ?? null,
      signInWithGoogle,
      signOut,
    }),
    [state, signInWithGoogle, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
