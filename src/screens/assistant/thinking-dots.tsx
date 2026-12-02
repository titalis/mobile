import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { assistantColors as c } from './colors';

/** "On it" dots: each bounces up 4 dp and back, 150 ms after the previous one (1.2 s loop). */
export function ThinkingDots() {
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {[0, 1, 2].map((i) => (
        <Dot key={i} delay={i * 150} />
      ))}
    </View>
  );
}

function Dot({ delay }: { delay: number }) {
  const reducedMotion = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(t);
      t.set(1);
      return;
    }
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration: 600, easing: Easing.bezier(0.42, 0, 0.58, 1) }), -1, true)));
  }, [delay, reducedMotion, t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.3 + t.get() * 0.7, transform: [{ translateY: -4 * t.get() }] }));
  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 6,
    height: 16,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: c.accent,
  },
});
