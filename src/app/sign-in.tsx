import { useState } from 'react';

import { useAuth } from '@/auth/auth-provider';
import { GoogleSignInError } from '@/auth/google';
import { config } from '@/config';
import { ApiError } from '@/lib/api';
import { Welcome } from '@/screens/welcome';

function errorMessage(error: unknown): string {
  if (error instanceof GoogleSignInError) return error.message;
  if (error instanceof ApiError) {
    if (error.status === 0) return "Can't reach Titalis right now. Check your connection and try again.";
    if (error.status === 503) return 'Google sign-in is not available on the server yet.';
    if (error.status === 401) return "We couldn't verify your Google account. Please try again.";
  }
  return 'Something went wrong signing in. Please try again.';
}

export default function SignInRoute() {
  const { signInWithGoogle } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const continueWithGoogle = async () => {
    setError(null);
    setPending(true);
    try {
      // On success the root layout swaps to the signed-in screens.
      await signInWithGoogle();
    } catch (e) {
      if (__DEV__) console.warn('Google sign-in failed', e);
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  };

  return (
    <Welcome
      onContinueWithGoogle={continueWithGoogle}
      googlePending={pending}
      error={error}
      showApple={config.appleSignIn}
    />
  );
}
