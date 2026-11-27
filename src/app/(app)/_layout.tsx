import { Stack } from 'expo-router';

import { useColors } from '@/theme';

/** Signed-in part of the app. */
export default function AppLayout() {
  const colors = useColors();
  return <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }} />;
}
