import { Pressable, StyleSheet, View } from 'react-native';

import type { CartSummary } from '@/api/types';
import { CartIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { estimateLabel, unpricedLabel } from '@/lib/cart';
import { formatItemCount } from '@/lib/format';
import { fonts, lightColors, radius, sizes, spacing, tabularNums, type CartColorSet } from '@/theme';

type CartTileProps = {
  cart: CartSummary;
  /** The cart's pastel (see `cartColorsById`). */
  color: CartColorSet;
  onPress?: () => void;
};

/** "You", "You + 4". */
function whoLabel(memberCount: number) {
  return memberCount <= 1 ? 'You' : `You + ${memberCount - 1}`;
}

/** A cart in the Home grid, on its own pastel. Pastels carry their own ink, so it looks the same in dark mode. */
export function CartTile({ cart, color, onPress }: CartTileProps) {
  const totalLabel = estimateLabel(cart);
  const unpriced = unpricedLabel(cart.estimate);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${cart.name}, ${formatItemCount(cart.itemCount)}, ${whoLabel(cart.memberCount)}, estimated total ${totalLabel}${unpriced ? `, ${unpriced}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, { backgroundColor: color.background }, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: color.tile }]}>
          <CartIcon size={22} color={color.ink} />
        </View>
        <ThemedText variant="labelMedium" style={{ color: color.inkMuted }}>
          {whoLabel(cart.memberCount)}
        </ThemedText>
      </View>

      <View style={styles.text}>
        <ThemedText variant="titleMedium" style={[styles.bold, styles.ink]} numberOfLines={2}>
          {cart.name}
        </ThemedText>
        <ThemedText variant="bodyMedium" style={[tabularNums, { color: color.inkMuted }]}>
          {formatItemCount(cart.itemCount)}
        </ThemedText>
        <ThemedText variant="titleLarge" style={[styles.bold, styles.ink, styles.price, tabularNums]}>
          {totalLabel}
        </ThemedText>
        {unpriced ? (
          <ThemedText variant="bodySmall" style={{ color: color.inkMuted }}>
            {unpriced}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

export const CART_TILE_MIN_HEIGHT = 164;

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: CART_TILE_MIN_HEIGHT,
    borderRadius: radius.cartCard,
    padding: spacing.lg,
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  icon: {
    width: sizes.tile,
    height: sizes.tile,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    gap: spacing.xxs,
  },
  bold: {
    fontFamily: fonts.bold,
  },
  // Pastels are light in both modes, so the text stays dark.
  ink: {
    color: lightColors.onSurface,
  },
  price: {
    marginTop: spacing.xs,
  },
});
