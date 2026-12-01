import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import type { CartItem, CartStoreTotal } from '@/api/types';
import { ThemedText } from '@/components/themed-text';
import { addedByLabel, offerAt } from '@/lib/cart';
import { formatPrice, formatQuantity } from '@/lib/format';
import { pastelFor } from '@/lib/product';
import { fonts, radius, spacing, tabularNums, useColors } from '@/theme';

type CartItemRowProps = {
  item: CartItem;
  /** The store whose prices the rows show (`preferredStore`). */
  store: CartStoreTotal | null;
  myUserId: string | undefined;
  /** Draws the divider above every row but the first. */
  first: boolean;
  /** Opens the product detail. */
  onPress?: () => void;
  /** Screen readers can't swipe: "Delete {name}" is offered as an accessibility action instead. */
  onDelete?: () => void;
};

export const CART_ITEM_ROW_MIN_HEIGHT = 72;
const THUMB = 48;

/**
 * One product in the cart: photo, name, who added it and its unit price, and
 * on the right the line total and quantity. Source: "Cart detail" board.
 */
export function CartItemRow({ item, store, myUserId, first, onPress, onDelete }: CartItemRowProps) {
  const colors = useColors();
  const offer = offerAt(item, store);
  const perKg = item.unit === 'kg';

  const unitPrice = offer
    ? `${formatPrice(offer.price, offer.currency)}${perKg ? ' / kg' : ' each'}`
    : store
      ? `Not at ${store.provider}`
      : 'No price yet';
  const meta = `${addedByLabel(item, myUserId)} · ${unitPrice}`;
  const lineTotal = offer ? formatPrice(offer.lineTotal, offer.currency) : '—';
  const quantity = formatQuantity(item.quantity, item.unit);
  const pastel = pastelFor(item.name);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        !first && { borderTopWidth: 1, borderTopColor: colors.surfaceContainer },
        pressed && { backgroundColor: colors.surfaceContainerLow },
      ]}
      accessibilityRole="button"
      accessibilityHint="Shows its prices by store"
      accessibilityLabel={`${item.name}, ${quantity}, ${lineTotal === '—' ? 'no price' : lineTotal}. ${meta}`}
      accessibilityActions={onDelete ? [{ name: 'delete', label: `Delete ${item.name}` }] : undefined}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'delete') onDelete?.();
      }}
    >
      {item.imageUrl ? (
        <Image
          source={item.imageUrl}
          contentFit="contain"
          style={[styles.thumb, { borderWidth: 1, borderColor: colors.surfaceContainerHighest }]}
          accessible={false}
          transition={150}
        />
      ) : (
        <View style={[styles.thumb, { backgroundColor: pastel.background }]}>
          <ThemedText variant="titleMedium" style={[styles.initial, { color: pastel.ink }]}>
            {item.name.trim().charAt(0).toUpperCase()}
          </ThemedText>
        </View>
      )}

      <View style={styles.text}>
        <ThemedText variant="titleMedium" numberOfLines={1}>
          {item.name}
        </ThemedText>
        <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={tabularNums} numberOfLines={1}>
          {meta}
        </ThemedText>
      </View>

      <View style={styles.amounts}>
        <ThemedText variant="titleMedium" style={tabularNums}>
          {lineTotal}
        </ThemedText>
        <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={tabularNums}>
          {quantity}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: CART_ITEM_ROW_MIN_HEIGHT,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  initial: {
    fontFamily: fonts.bold,
    fontSize: 18,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  amounts: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
});
