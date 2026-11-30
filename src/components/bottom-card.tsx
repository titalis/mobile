import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, type AccessibilityRole } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '@/lib/use-reduced-motion';
import { radius, spacing, useColors } from '@/theme';

/**
 * A white card at the bottom of the screen (scanner, product detail). Rises in (24 px, 280 ms) each
 * time it mounts; give it a new `key` to replay that for a new result.
 */
export function BottomCard({
  children,
  accessibilityRole,
}: {
  children: ReactNode;
  accessibilityRole?: AccessibilityRole;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 0 : 280,
      easing: Easing.bezier(0.2, 0, 0, 1),
      useNativeDriver: true,
    }).start();
  }, [progress, reduceMotion]);

  return (
    <Animated.View
      accessibilityRole={accessibilityRole}
      accessibilityLiveRegion="polite"
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          marginBottom: Math.max(insets.bottom, spacing.sm),
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.sm,
    borderRadius: radius.xl,
    padding: 20,
    gap: spacing.lg,
    boxShadow: '0 -2px 24px rgba(0, 0, 0, 0.25)',
  },
});
