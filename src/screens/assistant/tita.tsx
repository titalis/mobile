import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import { assistantColors as c } from './colors';

/** Tita's full size. In the answer state it's scaled down to 72 dp. */
export const TITA_SIZE = 200;
const EASE_IN_OUT = Easing.bezier(0.42, 0, 0.58, 1);
/** One unit of the faces' 100 × 100 drawing, in dp. */
const UNIT = TITA_SIZE / 100;

/** Tita's expression: one per assistant state. */
export type TitaFace = 'listening' | 'thinking' | 'happy' | 'sad';

type TitaProps = {
  /** Fast breathing while listening and thinking, calm otherwise. */
  fast: boolean;
  face: TitaFace;
};

/**
 * Tita, the assistant's mascot ("Assistant" boards): a yellow ball with a red, an orange and
 * a cream blob drifting inside it, a white highlight, a leaf on top, and a face that shows
 * what the assistant is doing. The board blurs the blobs with CSS; here each blob is a
 * radial gradient that fades to transparent, which looks the same and needs no blur
 * library. All loops run on the UI thread and stop with reduced motion.
 */
export function Tita({ fast, face }: TitaProps) {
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
    transform: [{ translateX: drift1.get() * 0.22 * TITA_SIZE }, { translateY: drift1.get() * -0.18 * TITA_SIZE }],
  }));
  const blob2 = useAnimatedStyle(() => ({
    transform: [{ translateX: drift2.get() * -0.2 * TITA_SIZE }, { translateY: drift2.get() * 0.22 * TITA_SIZE }],
  }));
  const blob3 = useAnimatedStyle(() => ({
    transform: [
      { translateX: drift3.get() * -0.12 * TITA_SIZE },
      { translateY: drift3.get() * -0.1 * TITA_SIZE },
      { scale: 1 + drift3.get() * 0.15 },
    ],
  }));

  return (
    <Animated.View style={[styles.tita, breathStyle]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* The leaf, behind the ball so the ball covers the stem's base. */}
      <Svg viewBox="0 0 40 30" style={styles.leaf}>
        <Path d="M6 30 C6 22 8 16 13 12" stroke={c.leaf} strokeWidth={3.5} strokeLinecap="round" fill="none" />
        <Path d="M12 13 C19 2 32 3 36 6 C31 16 20 19 12 13 Z" fill={c.leaf} />
      </Svg>
      <View style={styles.clip}>
        <Svg width={TITA_SIZE} height={TITA_SIZE} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="body" cx="50%" cy="62%" r="60%">
              <Stop offset="0" stopColor={c.titaLight} />
              <Stop offset="0.48" stopColor={c.titaMid} />
              <Stop offset="1" stopColor={c.titaDark} />
            </RadialGradient>
          </Defs>
          <Circle cx={TITA_SIZE / 2} cy={TITA_SIZE / 2} r={TITA_SIZE / 2} fill="url(#body)" />
        </Svg>
        <Blob style={[styles.blob1, blob1]} color={c.blobCream} opacity={0.85} id="b1" />
        <Blob style={[styles.blob2, blob2]} color={c.blobRed} opacity={0.8} id="b2" />
        <Blob style={[styles.blob3, blob3]} color={c.blobOrange} opacity={0.7} id="b3" />
        {/* Inner white glow at the edge, and the highlight near the top-left. */}
        <Svg width={TITA_SIZE} height={TITA_SIZE} style={StyleSheet.absoluteFill}>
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
          <Circle cx={TITA_SIZE / 2} cy={TITA_SIZE / 2} r={TITA_SIZE / 2} fill="url(#inner)" />
          <Ellipse
            cx={TITA_SIZE * 0.37}
            cy={TITA_SIZE * 0.21}
            rx={TITA_SIZE * 0.22}
            ry={TITA_SIZE * 0.13}
            fill="url(#shine)"
            rotation={-25}
            origin={`${TITA_SIZE * 0.37}, ${TITA_SIZE * 0.21}`}
          />
        </Svg>
        <Face face={face} />
      </View>
      <View style={[styles.ring, { borderColor: c.titaRing }]} />
    </Animated.View>
  );
}

/**
 * Tita's face, drawn in a 100 × 100 box over the ball (board: the `face*` SVGs).
 * Listening: open eyes that blink every 4 s. Thinking: eyes looking up and to the side,
 * back and forth. Happy: closed, smiling eyes and an open smile. Sad: eyebrows and a frown.
 */
function Face({ face }: { face: TitaFace }) {
  const reducedMotion = useReducedMotion();
  const blink = useSharedValue(1);
  const look = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(blink);
    cancelAnimation(look);
    blink.set(1);
    look.set(0);
    if (reducedMotion) return;
    if (face === 'listening') {
      // Board: open for 92% of a 4 s loop, shut at 95% (scaleY 0.1), open again at 100%.
      blink.set(
        withRepeat(
          withSequence(withDelay(3680, withTiming(0.1, { duration: 120 })), withTiming(1, { duration: 200 })),
          -1,
        ),
      );
    } else if (face === 'thinking') {
      look.set(withRepeat(withTiming(1, { duration: 1200, easing: EASE_IN_OUT }), -1, true));
    }
  }, [blink, face, look, reducedMotion]);

  const blinkStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: blink.get() }] }));
  const lookStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: look.get() * 5 * UNIT }, { translateY: look.get() * -3 * UNIT }],
  }));

  switch (face) {
    case 'listening':
      return (
        <>
          {/* Scales around the eyes' centre (y = 47), so they close in place. */}
          <Animated.View style={[styles.face, styles.eyesListening, blinkStyle]}>
            <FaceSvg>
              <Ellipse cx={38} cy={47} rx={7} ry={9} fill={c.face} />
              <Ellipse cx={62} cy={47} rx={7} ry={9} fill={c.face} />
              <Circle cx={40} cy={44} r={2.4} fill="#FFFFFF" />
              <Circle cx={64} cy={44} r={2.4} fill="#FFFFFF" />
            </FaceSvg>
          </Animated.View>
          <View style={styles.face}>
            <FaceSvg>
              <Ellipse cx={50} cy={66} rx={5} ry={6} fill={c.face} />
            </FaceSvg>
          </View>
        </>
      );
    case 'thinking':
      return (
        <>
          <Animated.View style={[styles.face, lookStyle]}>
            <FaceSvg>
              <Ellipse cx={38} cy={45} rx={6.5} ry={8.5} fill={c.face} />
              <Ellipse cx={62} cy={45} rx={6.5} ry={8.5} fill={c.face} />
              <Circle cx={41} cy={41} r={2.2} fill="#FFFFFF" />
              <Circle cx={65} cy={41} r={2.2} fill="#FFFFFF" />
            </FaceSvg>
          </Animated.View>
          <View style={styles.face}>
            <FaceSvg>
              <Path d="M43 66 Q50 63 57 66" stroke={c.face} strokeWidth={4} strokeLinecap="round" fill="none" />
            </FaceSvg>
          </View>
        </>
      );
    case 'happy':
      return (
        <View style={styles.face}>
          <FaceSvg>
            <Path d="M30 49 Q38 38 46 49" stroke={c.face} strokeWidth={6} strokeLinecap="round" fill="none" />
            <Path d="M54 49 Q62 38 70 49" stroke={c.face} strokeWidth={6} strokeLinecap="round" fill="none" />
            <Path d="M38 60 Q50 76 62 60 Z" fill={c.face} stroke={c.face} strokeWidth={3} strokeLinejoin="round" />
          </FaceSvg>
        </View>
      );
    case 'sad':
      return (
        <View style={styles.face}>
          <FaceSvg>
            <Path d="M30 34 L45 39" stroke={c.face} strokeWidth={4.5} strokeLinecap="round" />
            <Path d="M70 34 L55 39" stroke={c.face} strokeWidth={4.5} strokeLinecap="round" />
            <Ellipse cx={38} cy={49} rx={6} ry={7.5} fill={c.face} />
            <Ellipse cx={62} cy={49} rx={6} ry={7.5} fill={c.face} />
            <Path d="M42 69 Q50 63 58 69" stroke={c.face} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          </FaceSvg>
        </View>
      );
  }
}

function FaceSvg({ children }: { children: ReactNode }) {
  return (
    <Svg width={TITA_SIZE} height={TITA_SIZE} viewBox="0 0 100 100">
      {children}
    </Svg>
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
  tita: {
    width: TITA_SIZE,
    height: TITA_SIZE,
  },
  // Board: left 50%, top −11%, 26% wide, nudged left by 6%; 40 × 30 drawing.
  leaf: {
    position: 'absolute',
    left: TITA_SIZE * 0.44,
    top: -TITA_SIZE * 0.11,
    width: TITA_SIZE * 0.26,
    height: TITA_SIZE * 0.26 * 0.75,
  },
  clip: {
    ...StyleSheet.absoluteFill,
    borderRadius: TITA_SIZE / 2,
    overflow: 'hidden',
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: TITA_SIZE / 2,
    borderWidth: 2,
  },
  face: {
    ...StyleSheet.absoluteFill,
  },
  eyesListening: {
    transformOrigin: '50% 47%',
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
