import { StyleSheet, View } from 'react-native';

import { Shimmer } from '@/components/shimmer';
import { radius, sizes, spacing, useColors } from '@/theme';

import { PRODUCT_ROW_MIN_HEIGHT } from './product-row';

// Line widths per card (name, detail), so the placeholders don't look stamped out.
const CARDS: [`${number}%`, `${number}%`][] = [
  ['62%', '38%'],
  ['48%', '54%'],
  ['70%', '30%'],
  ['55%', '46%'],
  ['40%', '50%'],
];
/** Each card starts its shimmer this much later, so the light flows down the list. */
const WAVE_DELAY_MS = 90;
/** Each card is this much fainter than the one above, so the list fades out. */
const FADE_STEP = 0.14;

/**
 * Loading placeholder for search results. Same shape as the real list (the
 * "N products" label and result rows), so nothing moves when results arrive.
 * Source: "Search · loading" artboard.
 */
export function SearchSkeleton() {
  const colors = useColors();

  return (
    <View style={styles.container} accessible accessibilityRole="progressbar" accessibilityLabel="Searching products">
      <View style={styles.labelArea}>
        <Shimmer width={96} height={14} borderRadius={7} />
      </View>
      {CARDS.map(([nameWidth, detailWidth], index) => {
        const delay = index * WAVE_DELAY_MS;
        return (
          <View
            key={index}
            style={[styles.card, { backgroundColor: colors.card, opacity: 1 - index * FADE_STEP }]}
          >
            <Shimmer width={56} height={56} borderRadius={14} delay={delay} />
            <View style={styles.lines}>
              <Shimmer width={nameWidth} height={16} borderRadius={8} delay={delay} />
              <Shimmer width={detailWidth} height={12} borderRadius={6} delay={delay} />
            </View>
            <Shimmer width={64} height={sizes.iconButton} borderRadius={radius.full} delay={delay} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  labelArea: {
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingBottom: 6,
  },
  card: {
    minHeight: PRODUCT_ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: radius.card,
  },
  lines: {
    flex: 1,
    gap: 10,
  },
});
