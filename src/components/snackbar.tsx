import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { radius, shadows, sizes, spacing, useColors } from '@/theme';

type SnackbarProps = {
  /** Null hides it. Changing the message restarts the timer. */
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  onHide: () => void;
  /** Milliseconds before it hides itself. */
  duration?: number;
  /** Distance from the bottom of the screen, e.g. to clear a floating button. Defaults to the safe area + 16. */
  bottom?: number;
};

/** A short message at the bottom of the screen, with an optional action like "Undo". */
export function Snackbar({ message, actionLabel, onAction, onHide, duration = 4000, bottom }: SnackbarProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onHide, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onHide]);

  if (!message) return null;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.bar,
        { backgroundColor: colors.inverseSurface, bottom: bottom ?? insets.bottom + spacing.lg, boxShadow: shadows.level3 },
      ]}
    >
      <ThemedText variant="bodyMedium" style={[styles.text, { color: colors.inverseOnSurface }]}>
        {message}
      </ThemedText>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onAction();
            onHide();
          }}
          style={styles.action}
        >
          <ThemedText variant="labelLarge" style={{ color: colors.inversePrimary }}>
            {actionLabel}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    minHeight: sizes.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    borderRadius: radius.md,
  },
  text: {
    flex: 1,
    paddingVertical: spacing.md,
  },
  action: {
    minHeight: sizes.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
});
