import { Stack } from 'expo-router';

import { useColors } from '@/theme';

/** Signed-in part of the app. */
export default function AppLayout() {
  const colors = useColors();
  // Sheets that fit their content: New cart, Add a cart, Join a cart.
  const sheet = {
    presentation: 'formSheet',
    sheetAllowedDetents: 'fitToContents',
    sheetGrabberVisible: true,
    sheetCornerRadius: 28,
    headerShown: false,
    contentStyle: { backgroundColor: colors.card },
  } as const;
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* Search opens in place over Home in the design, so fade instead of sliding. */}
      <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }} />
      <Stack.Screen name="cart/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
      {/* Full screen over everything: the camera is the whole screen. */}
      <Stack.Screen
        name="scanner"
        options={{
          headerShown: false,
          presentation: 'fullScreenModal',
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: '#14170F' },
        }}
      />
      {/* Full screen, fixed dark green like the board, in light and dark mode. */}
      <Stack.Screen
        name="assistant"
        options={{
          headerShown: false,
          presentation: 'fullScreenModal',
          animation: 'fade',
          contentStyle: { backgroundColor: '#003907' },
        }}
      />
      <Stack.Screen name="new-cart" options={sheet} />
      <Stack.Screen name="add-cart" options={sheet} />
      <Stack.Screen name="join" options={sheet} />
    </Stack>
  );
}
