import { Pressable, StyleSheet, View } from 'react-native';

import type { CartDetail, CartSummary } from '@/api/types';
import { ThemedText } from '@/components/themed-text';
import { estimatedTotal, initialOf } from '@/lib/cart';
import { formatItemCount, formatPrice } from '@/lib/format';
import { fonts, palette, radius, spacing, tabularNums, useColors } from '@/theme';

type FeatureCartCardProps = {
  cart: CartSummary;
  /** Full cart, for members and totals. Undefined while it loads. */
  detail?: CartDetail;
  onPress?: () => void;
};

// Avatar colors on the dark green card, in member order.
const avatarColors = [
  { background: palette.primary[80], ink: palette.primary[10] },
  { background: palette.tertiary[80], ink: palette.tertiary[10] },
  { background: palette.secondary[80], ink: palette.secondary[10] },
];
const MAX_AVATARS = 3;

/** The dark green "Up next" card: the most recently changed cart. */
export function FeatureCartCard({ cart, detail, onPress }: FeatureCartCardProps) {
  const colors = useColors();
  const estimate = detail ? estimatedTotal(detail) : null;
  const members = detail?.members.slice(0, MAX_AVATARS) ?? [];

  const totalLabel = !detail
    ? '—'
    : estimate
      ? formatPrice(estimate.total, estimate.currency)
      : formatPrice(0);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Up next: ${cart.name}, ${formatItemCount(cart.itemCount)}, estimated total ${totalLabel}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.feature }, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <View style={styles.titles}>
          <ThemedText variant="labelMedium" style={[styles.eyebrow, { color: colors.featureLabel }]}>
            Up next
          </ThemedText>
          <ThemedText variant="titleLarge" style={[styles.bold, { color: colors.onFeature }]} numberOfLines={2}>
            {cart.name}
          </ThemedText>
        </View>
        {members.length > 0 ? (
          <View style={styles.avatars} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {members.map((member, index) => {
              const color = avatarColors[index % avatarColors.length];
              return (
                <View
                  key={member.userId}
                  style={[
                    styles.avatar,
                    { backgroundColor: color.background, borderColor: colors.feature },
                    index > 0 && styles.avatarOverlap,
                  ]}
                >
                  <ThemedText variant="labelMedium" style={[styles.bold, { color: color.ink }]}>
                    {initialOf(member.name)}
                  </ThemedText>
                </View>
              );
            })}
          </View>
        ) : null}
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
  eyebrow: {
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
  },
  bold: {
    fontFamily: fonts.bold,
  },
  avatars: {
    flexDirection: 'row',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOverlap: {
    marginLeft: -spacing.sm,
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
