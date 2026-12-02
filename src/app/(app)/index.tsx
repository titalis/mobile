import { router } from 'expo-router';
import { Alert } from 'react-native';

import { useAuth } from '@/auth/auth-provider';
import { Home } from '@/screens/home';

export default function HomeRoute() {
  const { user, token, signOut } = useAuth();

  // Development builds only: prints the session token to the Metro terminal
  // (where `npx expo start` runs) for testing the API from Postman or curl.
  // `__DEV__` is false in release builds, so this never ships.
  const logSessionToken = () => {
    console.log(
      `\n[dev] Session token for ${user?.email ?? 'current user'}:\n${token}\n` +
        'Use it as the header  Authorization: Bearer <token>\n',
    );
  };

  // Temporary profile menu until there's a profile screen.
  const openProfile = () => {
    Alert.alert(user?.name ?? 'Your account', user?.email ?? undefined, [
      ...(__DEV__ ? [{ text: 'Log session token (dev)', onPress: logSessionToken }] : []),
      { text: 'Sign out', style: 'destructive' as const, onPress: () => signOut() },
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  };

  return (
    <Home
      onOpenCart={(id) => router.push({ pathname: '/cart/[id]', params: { id } })}
      onAddCart={() => router.push('/add-cart')}
      onSearch={() => router.push('/search')}
      onScan={() => router.push('/scanner')}
      onProfile={openProfile}
      onAssistant={() => router.push('/assistant')}
    />
  );
}
