import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View, type DimensionValue, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useReducedMotion } from '@/lib/use-reduced-motion';
import { useColors } from '@/theme';

type ShimmerProps = {
  width: DimensionValue;
  height: number;
  borderRadius: number;
  /** Start delay, so a list of placeholders shimmers in a wave. */
  delay?: number;
  style?: ViewStyle;
};

const DURATION = 1500;
// Same curve and sweep as the design's CSS: a 250%-wide gradient moved from 150% to -50%.
const EASING = Easing.bezier(0.4, 0, 0.2, 1);
const GRADIENT_SCALE = 2.5;

/**
 * A skeleton block with a soft light sweeping across it, left to right.
 * Holds still when reduce motion is on.
 */
export function Shimmer({ width, height, borderRadius, delay = 0, style }: ShimmerProps) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  const [blockWidth, setBlockWidth] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion || blockWidth === 0) return;
    progress.setValue(0);
    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.timing(progress, { toValue: 1, duration: DURATION, easing: EASING, useNativeDriver: true }),
      ),
    ]);
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, blockWidth, delay, progress]);

  const gradientWidth = blockWidth * GRADIENT_SCALE;
  // CSS background-position 150% → -50% for an image 2.5× the box.
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [(blockWidth - gradientWidth) * 1.5, (blockWidth - gradientWidth) * -0.5],
  });

  return (
    <View
      onLayout={(event) => setBlockWidth(event.nativeEvent.layout.width)}
      style={[{ width, height, borderRadius, backgroundColor: colors.skeleton, overflow: 'hidden' }, style]}
    >
      {!reduceMotion && blockWidth > 0 ? (
        <Animated.View style={[StyleSheet.absoluteFill, { width: gradientWidth, transform: [{ translateX }] }]}>
          <Svg width={gradientWidth} height={height}>
            <Defs>
              <LinearGradient id="shimmer" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={colors.skeleton} />
                <Stop offset="0.35" stopColor={colors.skeleton} />
                <Stop offset="0.5" stopColor={colors.skeletonHighlight} />
                <Stop offset="0.65" stopColor={colors.skeleton} />
                <Stop offset="1" stopColor={colors.skeleton} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width={gradientWidth} height={height} fill="url(#shimmer)" />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}
