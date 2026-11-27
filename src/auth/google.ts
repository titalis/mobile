import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';

import { config } from '@/config';

/** A sign-in failure with a message that's safe to show the user. */
export class GoogleSignInError extends Error {
  name = 'GoogleSignInError';
}

let configured = false;

function ensureConfigured() {
  if (configured) return;
  if (!config.google.webClientId) {
    throw new GoogleSignInError('Google sign-in is not set up yet (missing EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID).');
  }
  GoogleSignin.configure({
    // Android needs the web client ID to return an ID token.
    webClientId: config.google.webClientId,
    iosClientId: config.google.iosClientId,
    // We only need the ID token for our backend: no offline access or extra scopes.
  });
  configured = true;
}

/**
 * Shows Google's account picker and returns the ID token to send to `POST /auth/google`.
 * Returns `null` if the user closes the picker.
 */
export async function getGoogleIdToken(): Promise<string | null> {
  ensureConfigured();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return null; // cancelled
    if (!response.data.idToken) throw new GoogleSignInError('Google did not return an ID token.');
    return response.data.idToken;
  } catch (error) {
    if (isErrorWithCode(error)) {
      switch (error.code) {
        case statusCodes.SIGN_IN_CANCELLED:
          return null;
        case statusCodes.IN_PROGRESS:
          throw new GoogleSignInError('Sign-in is already in progress.');
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
          throw new GoogleSignInError('Google Play Services is not available or out of date.');
      }
    }
    throw error;
  }
}

/**
 * Gets a fresh ID token without any UI, for a user who already signed in with
 * Google on this device. Returns `null` if that isn't possible.
 */
export async function getGoogleIdTokenSilently(): Promise<string | null> {
  try {
    ensureConfigured();
    const response = await GoogleSignin.signInSilently();
    return response.type === 'success' ? response.data.idToken : null;
  } catch {
    return null;
  }
}

/** Forgets the Google account on this device, so the next sign-in shows the picker. */
export async function signOutOfGoogle(): Promise<void> {
  try {
    ensureConfigured();
    await GoogleSignin.signOut();
  } catch {
    // Not signed in with Google, or not configured: nothing to do.
  }
}
