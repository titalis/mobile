import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useJoinCart } from '@/api/carts';
import type { CartDetail } from '@/api/types';
import { ArrowLeftIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { ApiError } from '@/lib/api';
import { codeFromInvite } from '@/lib/invite';
import { fonts, radius, sizes, spacing, typography, useColors } from '@/theme';

type JoinCartProps = {
  /** Fills the field, e.g. from a link's `code` parameter. */
  initialCode?: string;
  onBack: () => void;
  onJoined: (cart: CartDetail) => void;
};

function errorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 0) return "Can't reach Titalis. Check your connection and try again.";
    if (error.status === 404) return 'This invite isn’t valid or has expired. Ask for a new link.';
    if (error.status === 409) return 'You already have the maximum number of carts (50).';
  }
  return 'Couldn’t join the cart. Please try again.';
}

/** "Join a cart" sheet: paste an invite link or code. Source: "Join a cart · code" board. */
export function JoinCart({ initialCode, onBack, onJoined }: JoinCartProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(initialCode ?? '');
  const join = useJoinCart();

  const code = codeFromInvite(text);
  const canSubmit = code.length > 0 && !join.isPending;

  const submit = () => {
    if (!canSubmit) return;
    // What was pasted stays in the field if it fails.
    join.mutate(code, { onSuccess: onJoined });
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + spacing.xl }]}>
      <View style={styles.titleRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { backgroundColor: colors.surfaceContainer }]}
        >
          <ArrowLeftIcon color={colors.onSurface} />
        </Pressable>
        <ThemedText variant="titleLarge" accessibilityRole="header" style={styles.bold}>
          Join a cart
        </ThemedText>
      </View>

      <ThemedText variant="bodyMedium" color="onSurfaceVariant">
        Paste the link or code someone sent you to join their cart.
      </ThemedText>

      <View style={styles.field}>
        <ThemedText variant="labelLarge" nativeID="invite-code-label">
          Invite code
        </ThemedText>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Paste the link or code"
          placeholderTextColor={colors.onSurfaceVariant}
          autoFocus={!initialCode}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          returnKeyType="go"
          onSubmitEditing={submit}
          editable={!join.isPending}
          accessibilityLabelledBy="invite-code-label"
          accessibilityLabel="Invite code"
          style={[
            styles.input,
            typography.titleMedium,
            { color: colors.onSurface, borderColor: colors.primary, backgroundColor: colors.surfaceContainerLowest },
          ]}
        />
      </View>

      {join.isError ? (
        <ThemedText variant="bodyMedium" color="error" accessibilityRole="alert">
          {errorMessage(join.error)}
        </ThemedText>
      ) : null}

      <Pressable
        accessibilityRole="button"
        // Explicit, so Android doesn't announce the busy state in place of the label.
        accessibilityLabel="Join cart"
        accessibilityState={{ disabled: !canSubmit, busy: join.isPending }}
        disabled={!canSubmit}
        onPress={submit}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: canSubmit || join.isPending ? colors.primary : colors.surfaceContainerHighest },
          pressed && styles.pressed,
        ]}
      >
        {join.isPending ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <ThemedText variant="titleMedium" style={[styles.bold, { color: canSubmit ? colors.onPrimary : colors.outline }]}>
            Join cart
          </ThemedText>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginLeft: -spacing.md,
  },
  back: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: {
    fontFamily: fonts.bold,
  },
  field: {
    gap: 6,
  },
  input: {
    height: 64,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    textAlign: 'center',
  },
  button: {
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
