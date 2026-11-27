import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { CheckIcon, ScanIcon } from '@/components/icons';
import { cartColors, fonts, lightColors, palette, radius } from '@/theme';

import { useWelcomeColors } from './colors';

/**
 * The decorative hero on the Welcome screen: a shared cart card, two tilted
 * cards behind it, a floating scan badge and an "Olive oil added" toast.
 *
 * It's a fixed-size drawing, so its text doesn't scale with the system text
 * size, and the whole thing is hidden from screen readers.
 */

// The two background cards use the Peach and Sky cart colors. The placeholder
// text lines are only drawn here.
type CardColors = { card: string; icon: string; line1: string; line2: string };
const peach: CardColors = { card: cartColors.peach.background, icon: cartColors.peach.tile, line1: '#E8C2A6', line2: '#F2D3BE' };
const blue: CardColors = { card: cartColors.sky.background, icon: cartColors.sky.tile, line1: '#B7CBE8', line2: '#D2E0F4' };

const listItems = [
  { label: 'Whole milk', done: true },
  { label: 'Yerba mate', done: false },
  { label: 'Tomatoes', done: false },
];

export function HeroIllustration() {
  const colors = useWelcomeColors();

  return (
    <View
      style={styles.container}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.circle, { backgroundColor: colors.heroCircle }]} />

      <BackgroundCard colors={peach} style={styles.peachCard} lineWidths={[90, 60]} />
      <BackgroundCard colors={blue} style={styles.blueCard} lineWidths={[80, 52]} />

      <View style={styles.cartCard}>
        <View style={styles.cartHeader}>
          <Text allowFontScaling={false} style={styles.cartTitle}>
            Home groceries
          </Text>
          <View style={styles.avatars}>
            <Avatar initial="M" background={palette.primary[80]} color={palette.primary[10]} />
            <Avatar initial="S" background={palette.tertiary[80]} color={palette.tertiary[10]} overlap />
          </View>
        </View>

        <View style={styles.list}>
          {listItems.map((item) => (
            <View key={item.label} style={styles.listRow}>
              <View style={[styles.checkbox, item.done ? styles.checkboxDone : styles.checkboxEmpty]}>
                {item.done && <CheckIcon size={11} color={palette.primary[20]} strokeWidth={4} />}
              </View>
              <Text allowFontScaling={false} style={[styles.listLabel, item.done && styles.listLabelDone]}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <FloatingScanBadge />

      <View style={styles.toast}>
        <CheckIcon size={14} color={palette.primary[40]} strokeWidth={3} />
        <Text allowFontScaling={false} style={styles.toastLabel}>
          Olive oil added
        </Text>
      </View>
    </View>
  );
}

function BackgroundCard({
  colors,
  style,
  lineWidths,
}: {
  colors: CardColors;
  style: object;
  lineWidths: [number, number];
}) {
  return (
    <View style={[styles.bgCard, { backgroundColor: colors.card }, style]}>
      <View style={[styles.bgCardIcon, { backgroundColor: colors.icon }]} />
      <View style={styles.bgCardLines}>
        <View style={[styles.bgCardLine, { width: lineWidths[0], backgroundColor: colors.line1 }]} />
        <View style={[styles.bgCardLine, { width: lineWidths[1], backgroundColor: colors.line2 }]} />
      </View>
    </View>
  );
}

function Avatar({
  initial,
  background,
  color,
  overlap,
}: {
  initial: string;
  background: string;
  color: string;
  overlap?: boolean;
}) {
  return (
    <View style={[styles.avatar, { backgroundColor: background }, overlap && styles.avatarOverlap]}>
      <Text allowFontScaling={false} style={[styles.avatarLabel, { color }]}>
        {initial}
      </Text>
    </View>
  );
}

/** Scan badge that gently bobs up and down. Stays still when Reduce Motion is on. */
function FloatingScanBadge() {
  // Created once and kept for the component's lifetime.
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(progress, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (!cancelled && !reduceMotion) loop.start();
    });
    return () => {
      cancelled = true;
      loop.stop();
    };
  }, [progress]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });

  return (
    <Animated.View style={[styles.scanBadge, { transform: [{ translateY }, { rotate: '-8deg' }] }]}>
      <ScanIcon size={34} color={palette.tertiary[10]} />
    </Animated.View>
  );
}

// Positions and sizes match the 390 pt wide canvas artboard.
const styles = StyleSheet.create({
  container: {
    height: 330,
  },
  circle: {
    position: 'absolute',
    top: 22,
    alignSelf: 'center',
    width: 300,
    height: 300,
    borderRadius: radius.full,
  },
  bgCard: {
    position: 'absolute',
    borderRadius: radius.cartCard,
    padding: 16,
    justifyContent: 'space-between',
    boxShadow: '0 6px 18px rgba(24, 29, 19, 0.08)',
  },
  peachCard: {
    left: 44,
    top: 70,
    width: 170,
    height: 120,
    transform: [{ rotate: '-10deg' }],
  },
  blueCard: {
    right: 36,
    top: 54,
    width: 160,
    height: 116,
    transform: [{ rotate: '9deg' }],
  },
  bgCardIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
  },
  bgCardLines: {
    gap: 6,
  },
  bgCardLine: {
    height: 10,
    borderRadius: 6,
  },
  cartCard: {
    position: 'absolute',
    top: 128,
    alignSelf: 'center',
    width: 250,
    borderRadius: radius.xl,
    backgroundColor: lightColors.feature,
    padding: 20,
    gap: 14,
    boxShadow: '0 14px 32px rgba(0, 57, 7, 0.28)',
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: palette.primary[99],
  },
  avatars: {
    flexDirection: 'row',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: palette.primary[20],
  },
  avatarOverlap: {
    marginLeft: -7,
  },
  avatarLabel: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  list: {
    gap: 8,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: palette.primary[80],
  },
  checkboxEmpty: {
    borderWidth: 2,
    borderColor: palette.primary[80],
  },
  listLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: palette.primary[99],
  },
  listLabelDone: {
    color: palette.secondary[80],
    textDecorationLine: 'line-through',
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.full,
    backgroundColor: lightColors.featureTrack,
    overflow: 'hidden',
  },
  progressFill: {
    width: '34%',
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: palette.primary[80],
  },
  scanBadge: {
    position: 'absolute',
    right: 52,
    top: 250,
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: palette.tertiary[90],
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 20px rgba(43, 23, 0, 0.18)',
  },
  toast: {
    position: 'absolute',
    left: 46,
    top: 262,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: radius.full,
    backgroundColor: lightColors.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    boxShadow: '0 4px 12px rgba(24, 29, 19, 0.10)',
  },
  toastLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: palette.primary[40],
  },
});
