import type { ConfigContext, ExpoConfig } from 'expo/config';
import { withEntitlementsPlist, type ConfigPlugin } from 'expo/config-plugins';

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

  // Sign in with Apple needs a paid Apple Developer account: personal (free) teams can't
  // sign a build that has the capability. EXPO_PUBLIC_APPLE_SIGN_IN=false builds without it,
  // e.g. to run a Release build on your own iPhone. The app then hides the Apple button too.
  const appleSignIn = process.env.EXPO_PUBLIC_APPLE_SIGN_IN !== 'false';
  const ios = { ...config.ios, usesAppleSignIn: appleSignIn && (config.ios?.usesAppleSignIn ?? false) };
  // Prebuild still applies expo-apple-authentication's plugin, because the package is
  // installed, but after the listed plugins, so withoutAppleSignIn's change runs last.
  const listed = appleSignIn ? plugins : plugins.filter((p) => (Array.isArray(p) ? p[0] : p) !== 'expo-apple-authentication');
  const result: ExpoConfig = { ...config, name: config.name ?? 'Titalis', slug: config.slug ?? 'titalis', ios, plugins: listed };
  return appleSignIn ? result : withoutAppleSignIn(result);
};

/**
 * Removes the Sign in with Apple entitlement. expo-apple-authentication's plugin always
 * adds it, and prebuild applies that plugin whenever the package is installed.
 */
const withoutAppleSignIn: ConfigPlugin = (config) =>
  withEntitlementsPlist(config, (config) => {
    delete config.modResults['com.apple.developer.applesignin'];
    return config;
  });
