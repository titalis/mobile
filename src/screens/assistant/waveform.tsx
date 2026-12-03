import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming, type SharedValue } from 'react-native-reanimated';

import { assistantColors as c } from './colors';

/** How many bars fit: about the last 2.8 s, at one volume reading every 100 ms. */
export const WAVEFORM_BARS = 28;
const MIN_HEIGHT = 4;
const MAX_HEIGHT = 46;

/** One volume reading: `level` 0 (silence) to 1 (loud), and its number, which picks the colour. */
export type VolumeSample = { level: number; n: number };

/**
 * A scrolling waveform of what was heard, like a voice memo recorder. Each volume reading
 * becomes a bar on the right and moves left as new ones arrive, so the row shows the last
 * few seconds: louder sounds are taller bars, pauses are short ones. Before anything is
 * heard there are no bars. Every 5th reading is red, the others yellow, and taller bars are more opaque
 * ("Assistant · listening" board).
 */
export function Waveform({ samples }: { samples: SharedValue<VolumeSample[]> }) {
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: WAVEFORM_BARS }, (_, slot) => (
        <Bar key={slot} slot={slot} samples={samples} />
      ))}
    </View>
  );
}

/** One position in the row. Slot 0 is the oldest (left), the last slot the newest (right). */
function Bar({ slot, samples }: { slot: number; samples: SharedValue<VolumeSample[]> }) {
  const reducedMotion = useReducedMotion();
  const style = useAnimatedStyle(() => {
    const all = samples.get();
    // Readings fill from the right: with fewer than 28, the left slots stay empty.
    const sample = all[all.length - WAVEFORM_BARS + slot];
    if (!sample) return { opacity: 0, height: MIN_HEIGHT };
    const height = MIN_HEIGHT + sample.level * (MAX_HEIGHT - MIN_HEIGHT);
    return {
      // Each bar is absolutely positioned in a fixed slot and has no children, so animating its
      // height doesn't re-lay out the row (and keeps its rounded ends, unlike scaleY).
      height: reducedMotion ? height : withTiming(height, { duration: 90 }),
      opacity: 0.55 + (height / MAX_HEIGHT) * 0.45,
      backgroundColor: sample.n % 5 === 2 ? c.red : c.yellow,
    };
  });
  return (
    <View style={styles.slot}>
      <Animated.View style={[styles.bar, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  slot: {
    width: 4,
    height: MAX_HEIGHT,
    justifyContent: 'center',
  },
  bar: {
    position: 'absolute',
    width: 4,
    borderRadius: 2,
  },
});
