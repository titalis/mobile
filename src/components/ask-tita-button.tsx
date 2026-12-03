import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { titaColors, TitaHead } from '@/components/tita-head';
import { radius, sizes, spacing } from '@/theme';

/** One twinkle: shrink, turn and fade a little, then back (board: `.tw1`, `.tw2`). */
const TWINKLE_MS = 2600;
/** The sparkles' 24-unit drawing, shown 22 dp wide. */
const SPARKLE_SCALE = 22 / 24;

/**
 * "Ask Tita" ("Home · Ask Tita below Scan"): a dark green pill at the bottom right of Home,
 * under the Scan button, with Tita's head, its name and two twinkling sparkles. It's Tita's
 * colours in light and dark mode alike, like the assistant screen it opens.
 */
export function AskTitaButton({ bottom, onPress }: { bottom: number; onPress?: () => void }) {
  const reducedMotion = useReducedMotion();
  /** 0 → 1 over one twinkle, looping. Each sparkle reads it half a cycle apart. */
  const phase = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(phase);
    phase.set(0);
    if (!reducedMotion) {
      phase.set(withRepeat(withTiming(1, { duration: TWINKLE_MS, easing: Easing.linear }), -1, false));
    }
  }, [phase, reducedMotion]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ask Tita, your shopping assistant"
      onPress={onPress}
      style={({ pressed }) => [styles.pill, { bottom }, pressed && styles.pressed]}
    >
      <View style={styles.head}>
        <TitaHead size={36} />
      </View>
      <ThemedText variant="titleMedium" style={styles.label}>
        Ask Tita
      </ThemedText>
      <View style={styles.sparkles} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {/* The big sparkle spans x 1–19, y 4–22 of the drawing; the small one x 16–24, y 0–8. */}
        <Sparkle phase={phase} offset={0} viewBox="1 4 18 18" left={1} top={4} size={18} color={titaColors.yellow}
          d="M10 4 Q10 13 19 13 Q10 13 10 22 Q10 13 1 13 Q10 13 10 4 Z" />
        <Sparkle phase={phase} offset={0.5} viewBox="16 0 8 8" left={16} top={0} size={8} color={titaColors.sparkleLight}
          d="M20 0 Q20 4 24 4 Q20 4 20 8 Q20 4 16 4 Q20 4 20 0 Z" />
      </View>
    </Pressable>
  );
}

type SparkleProps = {
  phase: SharedValue<number>;
  /** Where in the twinkle this sparkle starts: the second one is half a cycle behind. */
  offset: number;
  viewBox: string;
  /** Its box in the 24-unit drawing, so it twinkles around its own centre. */
  left: number;
  top: number;
  size: number;
  color: string;
  d: string;
};

function Sparkle({ phase, offset, viewBox, left, top, size, color, d }: SparkleProps) {
  const style = useAnimatedStyle(() => {
    // A smooth there-and-back (ease-in-out): 0 at the start and end of the cycle, 1 halfway.
    const t = (1 - Math.cos(2 * Math.PI * ((phase.get() + offset) % 1))) / 2;
    return {
      opacity: 1 - t * 0.4,
      transform: [{ scale: 1 - t * 0.3 }, { rotate: `${t * 20}deg` }],
    };
  });
  const dp = size * SPARKLE_SCALE;
  return (
    <Animated.View style={[styles.sparkle, { left: left * SPARKLE_SCALE, top: top * SPARKLE_SCALE, width: dp, height: dp }, style]}>
      <Svg width={dp} height={dp} viewBox={viewBox}>
        <Path d={d} fill={color} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    right: spacing.lg,
    height: sizes.fabExtended,
    paddingLeft: spacing.sm,
    paddingRight: 20,
    borderRadius: radius.full,
    backgroundColor: titaColors.buttonBackground,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    // Board: a soft green shadow and a thin yellow line inside the edge.
    boxShadow: `0 4px 8px 3px rgba(0, 57, 7, 0.18), 0 1px 3px rgba(0, 0, 0, 0.25), inset 0 0 0 1.5px ${titaColors.buttonBorder}`,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  head: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: titaColors.buttonCircle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: titaColors.buttonText,
  },
  sparkles: {
    width: 22,
    height: 22,
    marginLeft: -4,
  },
  sparkle: {
    position: 'absolute',
  },
});
