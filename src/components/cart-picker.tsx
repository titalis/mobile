import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import type { CartSummary } from '@/api/types';
import { CartIcon, CheckIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { cartColorsById } from '@/lib/cart';
import { formatItemCount } from '@/lib/format';
import { radius, sizes, spacing, useColors } from '@/theme';

import { BottomCard } from './bottom-card';

type CartPickerProps = {
  title: string;
  carts: CartSummary[];
  selectedId: string | undefined;
  onPick: (cartId: string) => void;
  onCancel: () => void;
};

/** Picks a cart (where scans go, or where to add a product). Each cart shows its Home color. */
export function CartPicker({ title, carts, selectedId, onPick, onCancel }: CartPickerProps) {
  const colors = useColors();
  const colorsById = cartColorsById(carts);

  return (
    <BottomCard>
      <View style={styles.header}>
        <ThemedText variant="titleLarge" accessibilityRole="header" style={styles.flex}>
          {title}
        </ThemedText>
        <Pressable accessibilityRole="button" onPress={onCancel} hitSlop={12} style={styles.cancel}>
          <ThemedText variant="labelLarge" color="primary">
            Cancel
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {carts.map((cart, index) => {
          const selected = cart.id === selectedId;
          // The first cart is the dark green "Main cart" card on Home.
          const tile =
            index === 0
              ? { background: colors.feature, ink: colors.featureLabel }
              : { background: colorsById[cart.id].tile, ink: colorsById[cart.id].ink };
          return (
            <Pressable
              key={cart.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onPick(cart.id)}
              style={({ pressed }) => [
                styles.row,
                selected && { backgroundColor: colors.secondaryContainer },
                pressed && { backgroundColor: colors.surfaceContainerHigh },
              ]}
            >
              <View style={[styles.tile, { backgroundColor: tile.background }]}>
                <CartIcon size={20} color={tile.ink} />
              </View>
              <View style={styles.flex}>
                <ThemedText variant="titleMedium" numberOfLines={1}>
                  {cart.name}
                </ThemedText>
                <ThemedText variant="bodyMedium" color="onSurfaceVariant">
                  {formatItemCount(cart.itemCount)}
                </ThemedText>
              </View>
              {selected ? <CheckIcon size={22} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </BottomCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cancel: {
    minHeight: sizes.minTouchTarget,
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  list: {
    maxHeight: 320,
    marginHorizontal: -spacing.sm,
  },
  listContent: {
    gap: spacing.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.listItemMin,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
  },
  tile: {
    width: sizes.tile,
    height: sizes.tile,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
