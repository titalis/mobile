import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { assistantColors as c } from './colors';

/** How many bars show: the last 2.8 s, one bar every 100 ms. */
export const WAVEFORM_BARS = 28;
/** A new bar comes in every 100 ms, whether or not a volume reading arrived. */
const TICK_MS = 100;
const MIN_HEIGHT = 4;
const MAX_HEIGHT = 46;
const BAR_WIDTH = 4;
const GAP = 4;
const STEP = BAR_WIDTH + GAP;
/** Without a new reading, a bar is this much of the one before: a gap reads as a pause. */
const DECAY = 0.5;
/** Nothing is drawn until something this loud is heard. */
const HEARD = 0.05;

/** The latest volume reading: `level` 0 (silence) to 1 (loud), `n` counts readings. */
export type VolumeReading = { level: number; n: number };
type Bar = { level: number; n: number };

/**
 * A scrolling waveform of what was heard, like a voice memo recorder: louder sounds are
 * taller bars, pauses are short ones, and the row moves left as new bars come in on the
 * right. Every 5th bar is red, the others yellow, and taller bars are more opaque
 * ("Assistant · listening" board). Before anything is heard there are no bars.
 *
 * The recognizer sends volume readings unevenly (Android often goes quiet for 250–350 ms
 * before a loud syllable), so the row doesn't move with them. It runs on its own UI-thread
 * clock: one bar every 100 ms from the loudest reading since the last bar, sliding smoothly
 * in between.
 */
export function Waveform({ voice }: { voice: SharedValue<VolumeReading> }) {
  const reducedMotion = useReducedMotion();
  const bars = useSharedValue<Bar[]>([]);
  /** The loudest reading since the last bar, or −1 if none arrived. */
  const peak = useSharedValue(-1);
  const last = useSharedValue(0);
  const count = useSharedValue(0);
  /** Time since the last bar, in ms: drives the slide. */
  const elapsed = useSharedValue(0);

  // Collect readings on the UI thread as they arrive.
  useAnimatedReaction(
    () => voice.get(),
    (reading, previous) => {
      if (!previous || reading.n === previous.n) return;
      peak.set(Math.max(peak.get(), reading.level));
    },
  );

  useFrameCallback((frame) => {
    const delta = frame.timeSincePreviousFrame ?? 0;
    let time = elapsed.get() + delta;
    while (time >= TICK_MS) {
      time -= TICK_MS;
      const heard = peak.get();
      peak.set(-1);
      // No bars until a voice is heard; after that every tick is a bar, pauses included.
      if (count.get() === 0 && heard < HEARD) continue;
      const level = heard >= 0 ? heard : last.get() * DECAY;
      last.set(level);
      const n = count.get();
      count.set(n + 1);
      bars.set([...bars.get().slice(-WAVEFORM_BARS), { level, n }]);
    }
    elapsed.set(time);
  });

  // One more slot than shows: the newest bar slides in from the right edge.
  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: reducedMotion ? -STEP : -STEP * (elapsed.get() / TICK_MS) }],
  }));

  return (
    <View style={styles.window} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.row, rowStyle]}>
        {Array.from({ length: WAVEFORM_BARS + 1 }, (_, slot) => (
          <BarView key={slot} slot={slot} bars={bars} />
        ))}
      </Animated.View>
    </View>
  );
}

/** One position in the row. Slot 0 is the oldest (left), the last slot the newest (right). */
function BarView({ slot, bars }: { slot: number; bars: SharedValue<Bar[]> }) {
  const style = useAnimatedStyle(() => {
    const all = bars.get();
    // Bars fill from the right: with fewer than 29, the left slots stay empty.
    const bar = all[all.length - (WAVEFORM_BARS + 1) + slot];
    if (!bar) return { opacity: 0, height: MIN_HEIGHT };
    const height = MIN_HEIGHT + bar.level * (MAX_HEIGHT - MIN_HEIGHT);
    return {
      // No height animation: a bar keeps its height and the row slides. (Tweening it would
      // morph every bar into its neighbour each time the row steps back one slot.)
      height,
      opacity: 0.55 + (height / MAX_HEIGHT) * 0.45,
      backgroundColor: bar.n % 5 === 2 ? c.red : c.yellow,
    };
  });
  return (
    <View style={styles.slot}>
      <Animated.View style={[styles.bar, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Shows exactly 28 bars; the 29th waits just past the right edge.
  window: {
    width: WAVEFORM_BARS * STEP - GAP,
    height: 48,
    overflow: 'hidden',
  },
  row: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
  },
  slot: {
    width: BAR_WIDTH,
    height: MAX_HEIGHT,
    justifyContent: 'center',
  },
  bar: {
    position: 'absolute',
    width: BAR_WIDTH,
    borderRadius: 2,
  },
});
