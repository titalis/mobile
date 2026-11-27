import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { ApiError, apiRequest, type RequestOptions } from '@/lib/api';
import { clearRecentSearches } from '@/lib/recent-searches';

import { getGoogleIdToken, getGoogleIdTokenSilently, signOutOfGoogle } from './google';
import { clearSession, loadSession, saveSession } from './session-storage';
import type { Session, SignInResponse, User } from './types';

type AuthState =
  | { status: 'loading'; session: null }
  | { status: 'signedOut'; session: null }
  | { status: 'signedIn'; session: Session };

/** Calls the backend as the signed-in user. */
export type AuthedRequest = <T>(path: string, options?: Omit<RequestOptions, 'token'>) => Promise<T>;

type AuthContextValue = {
  status: AuthState['status'];
  user: User | null;
  /** Session token for `Authorization: Bearer`. Prefer `authedRequest`. */
  token: string | null;
  /**
   * Calls the backend with the session token. On a 401 it tries one silent
   * Google sign-in and retries; if that fails, the user is signed out.
   */
  authedRequest: AuthedRequest;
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

/** A new session from a silent Google sign-in, or null if that isn't possible. */
async function renewWithGoogle(): Promise<Session | null> {
  const idToken = await getGoogleIdTokenSilently();
  if (!idToken) return null;
  try {
    return await exchangeGoogleToken(idToken);
  } catch {
    return null;
  }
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
      return renewWithGoogle();
    }
    return saved;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({ status: 'loading', session: null });

  // The latest session, for callbacks that must not change identity on every sign-in.
  const sessionRef = useRef<Session | null>(null);
  useEffect(() => {
    sessionRef.current = state.session;
  }, [state.session]);
  // Shared so several requests failing with 401 at once trigger one renewal.
  const renewalRef = useRef<Promise<Session | null> | null>(null);

  useEffect(() => {
    let cancelled = false;
    restoreSession()
      .catch(() => null)
      .then((session) => {
        if (cancelled) return;
        sessionRef.current = session;
        setState(session ? { status: 'signedIn', session } : { status: 'signedOut', session: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Clears the session on this device, and every cached response with it. */
  const endSessionLocally = useCallback(async () => {
    sessionRef.current = null;
    setState({ status: 'signedOut', session: null });
    queryClient.clear();
    await clearSession();
  }, [queryClient]);

  const signInWithGoogle = useCallback(async () => {
    const idToken = await getGoogleIdToken();
    if (!idToken) return false;
    const session = await exchangeGoogleToken(idToken);
    // Another user may have used this device: start with an empty cache.
    queryClient.clear();
    sessionRef.current = session;
    setState({ status: 'signedIn', session });
    return true;
  }, [queryClient]);

  const signOut = useCallback(async () => {
    const token = sessionRef.current?.token;
    const userId = sessionRef.current?.user.id;
    await endSessionLocally();
    // Searches are personal: don't leave them for the next person on this device.
    if (userId) clearRecentSearches(userId);
    await signOutOfGoogle();
    if (token) {
      // Best effort: the session is already gone on this device.
      await apiRequest('/auth/logout', { method: 'POST', token }).catch(() => {});
    }
  }, [endSessionLocally]);

  const authedRequest = useCallback<AuthedRequest>(
    async (path, options) => {
      const token = sessionRef.current?.token;
      if (!token) throw new ApiError(401, 'unauthorized');

      try {
        return await apiRequest(path, { ...options, token });
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;

        renewalRef.current ??= renewWithGoogle().finally(() => {
          renewalRef.current = null;
        });
        const renewed = await renewalRef.current;
        if (!renewed) {
          await endSessionLocally();
          throw error;
        }
        setState({ status: 'signedIn', session: renewed });
        sessionRef.current = renewed;
        return apiRequest(path, { ...options, token: renewed.token });
      }
    },
    [endSessionLocally],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.session?.user ?? null,
      token: state.session?.token ?? null,
      authedRequest,
      signInWithGoogle,
      signOut,
    }),
    [state, authedRequest, signInWithGoogle, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
