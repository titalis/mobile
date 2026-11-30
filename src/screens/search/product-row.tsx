import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import type { ProductInCart } from '@/api/carts';
import type { ProductSearchResult } from '@/api/types';
import { CartIcon, ImageIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { formatQuantity } from '@/lib/format';
import { categoryColorFor, leafCategory, offerPriceLabel } from '@/lib/product';
import { radius, sizes, spacing, tabularNums, useColors } from '@/theme';

type ProductRowProps = {
  product: ProductSearchResult;
  /** Carts that already hold this product. */
  inCarts: ProductInCart[];
  onAdd?: () => void;
  /** Tapping the photo or text: opens the product detail. */
  onOpen?: () => void;
};

/** "Dairy · $ 1.890", "Produce · $ 2.600 / kg", "Dairy · $ 1.790 at Coto" (cheapest of several stores), or "No price yet". */
function metaLine(product: ProductSearchResult) {
  const price = offerPriceLabel(product.offers, product.weighable);
  const category = leafCategory(product.categoryPath);
  return category ? `${category} · ${price}` : price;
}

/** "In Home groceries · 2×", or "In 3 carts". */
function inCartsLabel(inCarts: ProductInCart[]) {
  if (inCarts.length === 1) {
    const [only] = inCarts;
    return `In ${only.cartName} · ${formatQuantity(only.quantity, only.unit)}`;
  }
  return `In ${inCarts.length} carts`;
}

const THUMB = 56;

/** A search result: photo, name, category and price, which carts have it, and Add. */
export function ProductRow({ product, inCarts, onAdd, onOpen }: ProductRowProps) {
  const colors = useColors();
  const inCart = inCarts.length > 0;
  const pastel = categoryColorFor(product.categoryPath);

  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
      {/* The photo and text open the product; Add stays its own button, so screen readers reach both. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, ${metaLine(product)}${inCart ? `, ${inCartsLabel(inCarts)}` : ''}`}
        accessibilityHint="Shows its prices by store"
        onPress={onOpen}
        disabled={!onOpen}
        style={({ pressed }) => [styles.open, pressed && styles.pressed]}
      >
        {product.image ? (
          <Image
            source={product.image}
            contentFit="contain"
            style={styles.thumb}
            accessibilityIgnoresInvertColors
            accessible={false}
            transition={150}
          />
        ) : (
          <View style={[styles.thumb, { backgroundColor: pastel.background }]}>
            <ImageIcon size={22} color={pastel.ink} />
          </View>
        )}

        <View style={styles.text}>
          <ThemedText variant="titleMedium" numberOfLines={2}>
            {product.name}
          </ThemedText>
          <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={tabularNums} numberOfLines={1}>
            {metaLine(product)}
          </ThemedText>
          {inCart ? (
            <View style={styles.inCart}>
              <CartIcon size={14} color={colors.primary} strokeWidth={2.2} />
              <ThemedText variant="titleSmall" color="primary" style={[styles.flexShrink, tabularNums]} numberOfLines={1}>
                {inCartsLabel(inCarts)}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add ${product.name} to a cart`}
        onPress={onAdd}
        style={({ pressed }) => [
          styles.add,
          // Already in a cart: tonal. New: filled (App patterns → Search result row).
          { backgroundColor: inCart ? colors.secondaryContainer : colors.primary },
          pressed && styles.pressed,
        ]}
      >
        <ThemedText variant="labelLarge" color={inCart ? 'onSecondaryContainer' : 'onPrimary'}>
          Add
        </ThemedText>
      </Pressable>
    </View>
  );
}

export const PRODUCT_ROW_MIN_HEIGHT = 80;

const styles = StyleSheet.create({
  row: {
    minHeight: PRODUCT_ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: radius.card,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: 14,
    // Photos sit on white, as in the design, in both modes.
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  open: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  text: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },
  inCart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  flexShrink: {
    flexShrink: 1,
  },
  add: {
    height: sizes.iconButton,
    minWidth: 64,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
