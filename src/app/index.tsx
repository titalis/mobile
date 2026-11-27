import { Stack } from 'expo-router';

import { Welcome } from '@/screens/welcome';

export default function WelcomeRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Welcome />
    </>
  );
}
