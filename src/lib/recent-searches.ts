import Storage from 'expo-sqlite/kv-store';
import { useCallback, useState } from 'react';

/**
 * Recent product searches, kept on the device per user.
 * Stored as a JSON array of strings in expo-sqlite's key-value store, most recent first.
 */

const MAX_RECENT = 10;
/** The backend needs at least 2 characters to search. */
export const MIN_QUERY_LENGTH = 2;

const keyFor = (userId: string) => `titalis.recentSearches.${userId}`;

function load(userId: string): string[] {
  try {
    const raw = Storage.getItemSync(keyFor(userId));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((q): q is string => typeof q === 'string') : [];
  } catch {
    return [];
  }
}

function save(userId: string, recent: string[]) {
  Storage.setItemSync(keyFor(userId), JSON.stringify(recent));
}

/** Deletes a user's recent searches from this device (on sign-out). */
export function clearRecentSearches(userId: string) {
  Storage.removeItemSync(keyFor(userId));
}

/**
 * The user's recent searches, read synchronously so they show on the first frame.
 * Only the search screen uses this, so plain React state is enough. If several
 * screens need it live, move it to a shared store (e.g. Zustand) behind this same API.
 */
export function useRecentSearches(userId: string | undefined) {
  const [recent, setRecent] = useState<string[]>(() => (userId ? load(userId) : []));

  const update = useCallback(
    (next: string[]) => {
      setRecent(next);
      if (userId) save(userId, next);
    },
    [userId],
  );

  /** Moves the query to the top: trimmed, at least 2 characters, no duplicates (ignoring case), max 10. */
  const add = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (trimmed.length < MIN_QUERY_LENGTH) return;
      setRecent((current) => {
        const next = [trimmed, ...current.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(
          0,
          MAX_RECENT,
        );
        if (userId) save(userId, next);
        return next;
      });
    },
    [userId],
  );

  const remove = useCallback(
    (query: string) => update(recent.filter((q) => q !== query)),
    [recent, update],
  );

  const clear = useCallback(() => update([]), [update]);

  return { recent, add, remove, clear };
}
