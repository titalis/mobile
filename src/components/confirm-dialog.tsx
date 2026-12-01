import type { ReactNode } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { fonts, radius, shadows, sizes, spacing, useColors } from '@/theme';

type ConfirmDialogProps = {
  visible: boolean;
  /** Icon drawn in the circle above the title, given its color. */
  icon: (color: string) => ReactNode;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Shows progress on the confirm button and blocks both buttons. */
  pending?: boolean;
  /** Shown under the message, e.g. when the action failed. */
  error?: string | null;
};

/**
 * An alert dialog for a destructive action: Cancel, or a red confirm button.
 * Source: "Cart · delete confirmation" board.
 */
export function ConfirmDialog({
  visible,
  icon,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  pending = false,
  error,
}: ConfirmDialogProps) {
  const colors = useColors();
  const cancel = () => {
    if (!pending) onCancel();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cancel} statusBarTranslucent>
      <View style={[styles.scrim, { backgroundColor: colors.scrim }]}>
        <View
          accessibilityRole="alert"
          accessibilityViewIsModal
          style={[styles.dialog, { backgroundColor: colors.card, boxShadow: shadows.level3 }]}
        >
          <View style={[styles.iconCircle, { backgroundColor: colors.errorContainer }]}>{icon(colors.error)}</View>
          <ThemedText variant="titleLarge" accessibilityRole="header" style={styles.title}>
            {title}
          </ThemedText>
          <ThemedText variant="bodyMedium" color="onSurfaceVariant">
            {message}
          </ThemedText>
          {error ? (
            <ThemedText variant="bodyMedium" color="error">
              {error}
            </ThemedText>
          ) : null}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              accessibilityState={{ disabled: pending }}
              disabled={pending}
              onPress={cancel}
              style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.surfaceContainer }]}
            >
              <ThemedText variant="labelLarge" color="primary">
                Cancel
              </ThemedText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              accessibilityState={{ disabled: pending, busy: pending }}
              disabled={pending}
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.button,
                styles.confirm,
                { backgroundColor: colors.error },
                pressed && styles.pressed,
              ]}
            >
              {pending ? (
                <ActivityIndicator color={colors.onError} />
              ) : (
                <ThemedText variant="labelLarge" style={{ color: colors.onError }}>
                  {confirmLabel}
                </ThemedText>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  dialog: {
    width: '100%',
    maxWidth: 312,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  iconCircle: {
    alignSelf: 'center',
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.bold,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  button: {
    minHeight: sizes.minTouchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirm: {
    minWidth: 88,
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.85,
  },
});
