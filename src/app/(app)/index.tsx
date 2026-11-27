import { Stack } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/auth-provider';
import { ThemedText } from '@/components/themed-text';
import { radius, sizes, spacing, useColors } from '@/theme';

/**
 * Temporary signed-in screen so the login flow can be tested end to end.
 * Replaced by the real Home screen later.
 */
export default function HomePlaceholder() {
  const { user, signOut } = useAuth();
  const colors = useColors();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Home', headerShown: false }} />
      <ThemedText variant="headlineSmall">Signed in</ThemedText>
      <ThemedText variant="bodyLarge" color="onSurfaceVariant" style={styles.center}>
        {user?.name ?? 'No name'}
        {'\n'}
        {user?.email ?? 'No email'}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        onPress={signOut}
        style={({ pressed }) => [
          styles.button,
          { borderColor: colors.outline },
          pressed && { opacity: 0.7 },
        ]}
      >
        <ThemedText variant="labelLarge" color="primary">
          Sign out
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  center: {
    textAlign: 'center',
  },
  button: {
    minHeight: sizes.button,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
