/**
 * Runtime configuration from the .env files (see .env.example).
 * Only EXPO_PUBLIC_* variables reach the app, and Expo inlines them at build time,
 * so each one must be read with its full name.
 */
export const config = {
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/+$/, ''),
  google: {
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
  },
  /** False when the build leaves out Sign in with Apple (see app.config.ts). */
  appleSignIn: process.env.EXPO_PUBLIC_APPLE_SIGN_IN !== 'false',
  /**
   * Which backend endpoint the voice assistant talks to: `v2` (`POST /chat/v2`, text plus
   * blocks such as a cart) or `v1` (the legacy `POST /chat`, text only). Defaults to `v2`;
   * set `EXPO_PUBLIC_ASSISTANT_CHAT=v1` to switch back, e.g. against an older backend.
   */
  assistantChat: (process.env.EXPO_PUBLIC_ASSISTANT_CHAT === 'v1' ? 'v1' : 'v2') as 'v1' | 'v2',
} as const;
