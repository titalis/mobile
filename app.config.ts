import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Extends app.json with values that come from the environment (.env).
 *
 * Google Sign-In's config plugin needs the iOS URL scheme, which is the iOS
 * OAuth client ID reversed. We build it from EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
 * so the client ID lives in one place.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const plugins = [...(config.plugins ?? [])];

  if (iosClientId) {
    plugins.push([
      '@react-native-google-signin/google-signin',
      { iosUrlScheme: `com.googleusercontent.apps.${iosClientId.replace('.apps.googleusercontent.com', '')}` },
    ]);
  } else {
    // Without it the plugin would fail the build; Android still works.
    console.warn('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID is not set: Google Sign-In will not work on iOS builds.');
  }

  return { ...config, name: config.name ?? 'Titalis', slug: config.slug ?? 'titalis', plugins };
};

