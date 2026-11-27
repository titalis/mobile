import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { CheckIcon } from '@/components/icons';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { fonts } from '@/theme';

import { scannerColors } from './colors';

export const VIEWFINDER_WIDTH = 300;
export const VIEWFINDER_HEIGHT = 200;
const FRAME_RADIUS = 24;
const CORNER = 40;
const CORNER_WIDTH = 5;

export type ViewfinderState = 'ready' | 'added' | 'already' | 'unknown';

/**
 * The scan window: everything around it is dimmed, the corners take the
 * result's color, and a line sweeps while it waits for a barcode.
 */
export function Viewfinder({ state, style }: { state: ViewfinderState; style?: ViewStyle }) {
  const color = scannerColors[state];
  const corner = (position: ViewStyle) => (
    <View pointerEvents="none" style={[styles.corner, { borderColor: color }, position]} />
  );

  return (
    <View style={[styles.frame, style]} pointerEvents="none">
      <View style={styles.mask} />
      {corner(styles.topLeft)}
      {corner(styles.topRight)}
      {corner(styles.bottomLeft)}
      {corner(styles.bottomRight)}

      {state === 'ready' ? (
        <>
          <SweepLine />
          <View style={styles.center}>
            <Svg width={96} height={64} viewBox="0 0 48 32" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" opacity={0.85}>
              <Path d="M6 4v24M11 4v24M15 4v24M21 4v24M24 4v24M29 4v24M34 4v24M37 4v24M42 4v24" />
            </Svg>
          </View>
        </>
      ) : (
        <View style={styles.center}>
          <View style={[styles.badge, { backgroundColor: color }]}>
            {state === 'added' ? (
              <CheckIcon size={32} color={scannerColors.onBadge} strokeWidth={3} />
            ) : (
              <Text style={styles.badgeText} allowFontScaling={false}>
                {state === 'already' ? '2×' : '?'}
              </Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

/** Moves between 12% and 84% of the frame's height every 2.4 s. Hidden under reduce motion. */
function SweepLine() {
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) return;
    const easing = Easing.inOut(Easing.ease);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, { toValue: 1, duration: 1200, easing, useNativeDriver: true }),
        Animated.timing(progress, { toValue: 0, duration: 1200, easing, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [progress, reduceMotion]);

  if (reduceMotion) return null;

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [VIEWFINDER_HEIGHT * 0.12, VIEWFINDER_HEIGHT * 0.84],
  });
  return <Animated.View style={[styles.sweep, { transform: [{ translateY }] }]} />;
}

const styles = StyleSheet.create({
  frame: {
    width: VIEWFINDER_WIDTH,
    height: VIEWFINDER_HEIGHT,
  },
  mask: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: FRAME_RADIUS,
    // A huge spread darkens the whole screen except the window.
    boxShadow: `0 0 0 2000px ${scannerColors.mask}`,
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderWidth: 0,
  },
  topLeft: {
    top: -2,
    left: -2,
    borderTopWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderTopLeftRadius: 26,
  },
  topRight: {
    top: -2,
    right: -2,
    borderTopWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderTopRightRadius: 26,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderBottomWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderBottomLeftRadius: 26,
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    borderBottomWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderBottomRightRadius: 26,
  },
  sweep: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 2,
    borderRadius: 2,
    backgroundColor: scannerColors.sweep,
    boxShadow: `0 0 12px 2px ${scannerColors.sweepGlow}`,
  },
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    color: scannerColors.onBadge,
  },
});
