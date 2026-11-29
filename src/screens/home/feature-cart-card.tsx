import { Pressable, StyleSheet, View } from 'react-native';

import type { CartDetail, CartSummary } from '@/api/types';
import { StarIcon } from '@/components/icons';
import { MemberAvatars } from '@/components/member-avatars';
import { ThemedText } from '@/components/themed-text';
import { estimatedTotal } from '@/lib/cart';
import { formatItemCount, formatPrice } from '@/lib/format';
import { fonts, radius, spacing, tabularNums, useColors } from '@/theme';

type FeatureCartCardProps = {
  cart: CartSummary;
  /** Full cart, for members and totals. Undefined while it loads. */
  detail?: CartDetail;
  onPress?: () => void;
};

/** The dark green "Up next" card: the user's favorite cart, or the oldest one when there's no favorite. */
export function FeatureCartCard({ cart, detail, onPress }: FeatureCartCardProps) {
  const colors = useColors();
  const estimate = detail ? estimatedTotal(detail) : null;

  const totalLabel = !detail
    ? '—'
    : estimate
      ? formatPrice(estimate.total, estimate.currency)
      : formatPrice(0);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Up next${cart.isFavorite ? ', your favorite' : ''}: ${cart.name}, ${formatItemCount(cart.itemCount)}, estimated total ${totalLabel}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.feature }, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <View style={styles.titles}>
          <View style={styles.eyebrowRow}>
            <ThemedText variant="labelMedium" style={[styles.eyebrow, { color: colors.featureLabel }]}>
              Up next
            </ThemedText>
            {cart.isFavorite ? <StarIcon size={14} filled color={colors.featureAccent} /> : null}
          </View>
          <ThemedText variant="titleLarge" style={[styles.bold, { color: colors.onFeature }]} numberOfLines={2}>
            {cart.name}
          </ThemedText>
        </View>
        <MemberAvatars members={detail?.members ?? []} ringColor={colors.feature} />
      </View>

      <View style={styles.bottom}>
        <View>
          <ThemedText variant="bodyMedium" style={{ color: colors.featureLabelMuted }}>
            Estimated total
          </ThemedText>
          <ThemedText variant="displaySmall" style={[styles.amount, tabularNums, { color: colors.onFeature }]}>
            {totalLabel}
          </ThemedText>
        </View>
        <ThemedText variant="titleMedium" style={[styles.count, tabularNums, { color: colors.featureLabelMuted }]}>
          {formatItemCount(cart.itemCount)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: 20,
    gap: spacing.lg,
  },
  pressed: {
    opacity: 0.9,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  titles: {
    flex: 1,
    gap: spacing.xxs,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  eyebrow: {
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
  },
  bold: {
    fontFamily: fonts.bold,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  amount: {
    letterSpacing: -0.72,
  },
  count: {
    paddingBottom: 6,
  },
});
