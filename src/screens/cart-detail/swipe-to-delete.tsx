import * as Haptics from 'expo-haptics';
import { useMemo, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, type PanGestureActiveEvent } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolateColor,
  LinearTransition,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { TrashIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { fonts, spacing, useColors } from '@/theme';

/** Releasing past this (dp to the left) deletes. Source: "Cart · swipe to delete" board. */
const THRESHOLD = 120;
/** How far a row can be dragged. */
const MAX_DRAG = 300;
/** Deceleration used to project a flick: where the row would coast to after release. */
const DECELERATION = 0.99;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/** The list closes the gap a deleted row leaves. Module scope: builders made in render cost every render. */
export const ROW_LAYOUT = LinearTransition.duration(200);

function project(velocity: number) {
  'worklet';
  return ((velocity / 1000) * DECELERATION) / (1 - DECELERATION);
}

type SwipeToDeleteProps = {
  onDelete: () => void;
  children: ReactNode;
};

/**
 * Swipe left to delete: the row slides over a red "Delete" layer. Releasing past 120 dp, or a
 * quick flick, deletes; otherwise it springs back. Runs on the UI thread (Gesture Handler +
 * Reanimated), following Expo's "Swipe to delete a row" recipe.
 */
export function SwipeToDelete({ onDelete, children }: SwipeToDeleteProps) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const x = useSharedValue(0);
  const start = useSharedValue(0);
  // 0 → 1 once letting go would delete: darker red, bigger icon.
  const armed = useSharedValue(0);

  // Crossing the threshold: the visual change and one light haptic, in the same frame.
  useAnimatedReaction(
    () => x.get() <= -THRESHOLD,
    (past, wasPast) => {
      if (past === wasPast) return;
      armed.set(withTiming(past ? 1 : 0, { duration: reducedMotion ? 0 : 150, easing: EASE_OUT }));
      if (past) scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Light);
    },
  );

  const pan = usePanGesture(
    useMemo(
      () => ({
        // Only a horizontal drag moves the row, so vertical drags keep scrolling the cart.
        activeOffsetX: [-10, 10] as [number, number],
        failOffsetY: [-10, 10] as [number, number],
        onActivate: () => {
          'worklet';
          // Grabbing a row mid-spring continues from where it is.
          start.set(x.get());
        },
        onUpdate: (event: PanGestureActiveEvent) => {
          'worklet';
          x.set(Math.max(-MAX_DRAG, Math.min(0, start.get() + event.translationX)));
        },
        onDeactivate: (event: PanGestureActiveEvent & { canceled: boolean }) => {
          'worklet';
          const projected = x.get() + project(event.velocityX);
          if (!event.canceled && projected < -THRESHOLD) {
            x.set(
              withTiming(-width, { duration: reducedMotion ? 0 : 200, easing: EASE_OUT }, (finished) => {
                if (finished) scheduleOnRN(onDelete);
              }),
            );
          } else if (reducedMotion) {
            x.set(0);
          } else {
            x.set(withSpring(0, { duration: 300, dampingRatio: 1, velocity: event.velocityX }));
          }
        },
      }),
      [onDelete, reducedMotion, start, width, x],
    ),
  );

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const layerStyle = useAnimatedStyle(() => ({
    opacity: x.get() < 0 ? 1 : 0,
    backgroundColor: interpolateColor(armed.get(), [0, 1], [colors.swipeDelete, colors.swipeDeleteArmed]),
  }));
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + armed.get() * 0.25 }] }));

  return (
    <View style={styles.clip}>
      <Animated.View style={[styles.layer, layerStyle]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Animated.View style={iconStyle}>
          <TrashIcon size={22} color={colors.onSwipeDelete} />
        </Animated.View>
        <ThemedText variant="labelLarge" style={[styles.label, { color: colors.onSwipeDelete }]}>
          Delete
        </ThemedText>
      </Animated.View>
      <GestureDetector gesture={pan} touchAction="pan-y">
        <Animated.View style={[rowStyle, { backgroundColor: colors.card }]}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  // The red layer never shows outside the row.
  clip: {
    overflow: 'hidden',
  },
  layer: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    paddingRight: spacing.xl,
  },
  label: {
    fontFamily: fonts.bold,
  },
});
