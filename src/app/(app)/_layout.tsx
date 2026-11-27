import { Stack } from 'expo-router';

import { useColors } from '@/theme';

/** Signed-in part of the app. */
export default function AppLayout() {
  const colors = useColors();
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* Search opens in place over Home in the design, so fade instead of sliding. */}
      <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }} />
      <Stack.Screen
        name="new-cart"
        options={{
          presentation: 'formSheet',
          sheetAllowedDetents: 'fitToContents',
          sheetGrabberVisible: true,
          sheetCornerRadius: 28,
          headerShown: false,
          contentStyle: { backgroundColor: colors.card },
        }}
      />
    </Stack>
  );
}
