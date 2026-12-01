import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCreateCart } from '@/api/carts';
import { ThemedText } from '@/components/themed-text';
import { ApiError } from '@/lib/api';
import { radius, sizes, spacing, typography, useColors } from '@/theme';

const MAX_NAME_LENGTH = 100; // backend limit

function errorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 0) return "Can't reach Titalis. Check your connection and try again.";
    if (error.status === 409) return 'You already have the maximum number of carts (50).';
  }
  return "Couldn't create the cart. Please try again.";
}

/** Form sheet to name and create a cart. */
export default function NewCartSheet() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const createCart = useCreateCart();

  const trimmed = name.trim();
  const canSubmit = trimmed.length > 0 && !createCart.isPending;

  const submit = () => {
    if (!canSubmit) return;
    createCart.mutate(trimmed, {
      // The draft stays in the field if it fails, so the user can retry.
      onSuccess: () => router.back(),
    });
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + spacing.lg }]}>
      <ThemedText variant="titleLarge" accessibilityRole="header">
        New cart
      </ThemedText>

      <View style={styles.field}>
        <ThemedText variant="labelLarge" color="onSurfaceVariant" nativeID="cart-name-label">
          Name
        </ThemedText>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Home groceries"
          placeholderTextColor={colors.onSurfaceVariant}
          autoFocus
          maxLength={MAX_NAME_LENGTH}
          returnKeyType="done"
          onSubmitEditing={submit}
          editable={!createCart.isPending}
          accessibilityLabelledBy="cart-name-label"
          accessibilityLabel="Cart name"
          style={[
            styles.input,
            typography.bodyLarge,
            { color: colors.onSurface, borderColor: colors.outline, backgroundColor: colors.surfaceContainerLowest },
          ]}
        />
      </View>

      {createCart.isError ? (
        <ThemedText variant="bodyMedium" color="error" accessibilityRole="alert">
          {errorMessage(createCart.error)}
        </ThemedText>
      ) : null}

      <Pressable
        accessibilityRole="button"
        // Explicit, so Android doesn't announce the busy state in place of the label.
        accessibilityLabel="Create cart"
        accessibilityState={{ disabled: !canSubmit, busy: createCart.isPending }}
        disabled={!canSubmit}
        onPress={submit}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: canSubmit || createCart.isPending ? colors.primary : colors.surfaceContainerHighest },
          pressed && styles.pressed,
        ]}
      >
        {createCart.isPending ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <ThemedText variant="labelLarge" style={{ color: canSubmit ? colors.onPrimary : colors.outline }}>
            Create cart
          </ThemedText>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },
  field: {
    gap: spacing.sm,
  },
  input: {
    minHeight: sizes.buttonLarge,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  button: {
    minHeight: sizes.button,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
