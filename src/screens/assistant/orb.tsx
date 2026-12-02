import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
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
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { assistantColors as c } from './colors';

/** The orb's full size. In the answer state it's scaled down to 72 dp. */
export const ORB_SIZE = 200;
const EASE_IN_OUT = Easing.bezier(0.42, 0, 0.58, 1);

type OrbProps = {
  /** Fast breathing while listening and thinking, calm otherwise. */
  fast: boolean;
};

/**
 * The assistant's animated sphere ("Assistant" boards): a green gradient with three soft
 * blobs drifting inside it and a white highlight. The board blurs the blobs with CSS; here
 * each blob is a radial gradient that fades to transparent, which looks the same and needs
 * no blur library. All loops run on the UI thread and stop with reduced motion.
 */
export function Orb({ fast }: OrbProps) {
  const reducedMotion = useReducedMotion();
  const breath = useSharedValue(0);
  const drift1 = useSharedValue(0);
  const drift2 = useSharedValue(0);
  const drift3 = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      for (const value of [breath, drift1, drift2, drift3]) {
        cancelAnimation(value);
        value.set(0);
      }
      return;
    }
    const loop = (value: SharedValue<number>, duration: number) =>
      value.set(withRepeat(withTiming(1, { duration: duration / 2, easing: EASE_IN_OUT }), -1, true));
    breath.set(0);
    loop(breath, fast ? 1100 : 3200);
    loop(drift1, 6000);
    loop(drift2, 7500);
    loop(drift3, 5000);
  }, [breath, drift1, drift2, drift3, fast, reducedMotion]);

  const breathStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breath.get() * 0.06 }] }));
  // Board: d1 drifts up and right (22%, −18%), d2 down and left (−20%, 22%), d3 drifts and grows.
  const blob1 = useAnimatedStyle(() => ({
    transform: [{ translateX: drift1.get() * 0.22 * ORB_SIZE }, { translateY: drift1.get() * -0.18 * ORB_SIZE }],
  }));
  const blob2 = useAnimatedStyle(() => ({
    transform: [{ translateX: drift2.get() * -0.2 * ORB_SIZE }, { translateY: drift2.get() * 0.22 * ORB_SIZE }],
  }));
  const blob3 = useAnimatedStyle(() => ({
    transform: [
      { translateX: drift3.get() * -0.12 * ORB_SIZE },
      { translateY: drift3.get() * -0.1 * ORB_SIZE },
      { scale: 1 + drift3.get() * 0.15 },
    ],
  }));

  return (
    <Animated.View style={[styles.orb, breathStyle]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.clip}>
        <Svg width={ORB_SIZE} height={ORB_SIZE} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="body" cx="50%" cy="60%" r="60%">
              <Stop offset="0" stopColor={c.orbLight} />
              <Stop offset="0.45" stopColor={c.orbMid} />
              <Stop offset="1" stopColor={c.orbDark} />
            </RadialGradient>
          </Defs>
          <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE / 2} fill="url(#body)" />
        </Svg>
        <Blob style={[styles.blob1, blob1]} color={c.blobMint} opacity={0.9} id="b1" />
        <Blob style={[styles.blob2, blob2]} color={c.blobAmber} opacity={0.8} id="b2" />
        <Blob style={[styles.blob3, blob3]} color={c.blobDeep} opacity={0.7} id="b3" />
        {/* Inner white glow at the edge, and the highlight near the top-left. */}
        <Svg width={ORB_SIZE} height={ORB_SIZE} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="inner" cx="50%" cy="50%" r="50%">
              <Stop offset="0.75" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.5} />
            </RadialGradient>
            <RadialGradient id="shine" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.7} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE / 2} fill="url(#inner)" />
          <Ellipse
            cx={ORB_SIZE * 0.37}
            cy={ORB_SIZE * 0.21}
            rx={ORB_SIZE * 0.22}
            ry={ORB_SIZE * 0.13}
            fill="url(#shine)"
            rotation={-25}
            origin={`${ORB_SIZE * 0.37}, ${ORB_SIZE * 0.21}`}
          />
        </Svg>
      </View>
      <View style={[styles.ring, { borderColor: c.orbRing }]} />
    </Animated.View>
  );
}

/** A soft blob: a radial gradient from the colour to transparent, like a blurred circle. */
function Blob({ style, color, opacity, id }: { style: object; color: string; opacity: number; id: string }) {
  return (
    <Animated.View style={[styles.blob, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="0.55" stopColor={color} stopOpacity={opacity * 0.85} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx="50%" cy="50%" rx="50%" ry="50%" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  orb: {
    width: ORB_SIZE,
    height: ORB_SIZE,
  },
  clip: {
    ...StyleSheet.absoluteFill,
    borderRadius: ORB_SIZE / 2,
    overflow: 'hidden',
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: ORB_SIZE / 2,
    borderWidth: 2,
  },
  blob: {
    position: 'absolute',
  },
  // Board positions: left −10% top 30% 85×70%; right −15% top −5% 75×65%; left 25% bottom −25% 70×60%.
  // Each blob is drawn ~35% larger than the board's, since a gradient fades earlier than a blur.
  blob1: { left: '-20%', top: '20%', width: '105%', height: '90%' },
  blob2: { right: '-25%', top: '-15%', width: '95%', height: '85%' },
  blob3: { left: '15%', bottom: '-35%', width: '90%', height: '80%' },
});
