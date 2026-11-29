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
} as const;
