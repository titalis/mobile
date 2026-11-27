import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

import { ApiError } from './api';

/**
 * Shared TanStack Query client.
 *
 * Carts are edited by several people and the backend doesn't push changes
 * (TITA-8), so data goes stale quickly and is refetched whenever a screen
 * mounts or the app returns to the foreground.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retry network errors and 5xx, never 4xx: those won't fix themselves.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

// React Native has no window focus event: treat "app came to the foreground" as focus,
// so queries refetch when you come back to the app.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (status) => {
    focusManager.setFocused(status === 'active');
  });
}
