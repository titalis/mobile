import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import type { ProductInCart } from '@/api/carts';
import type { ProductSearchResult } from '@/api/types';
import { CartIcon, ImageIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { formatPrice, formatQuantity } from '@/lib/format';
import { categoryColorFor, leafCategory } from '@/lib/product';
import { radius, sizes, spacing, tabularNums, useColors } from '@/theme';

type ProductRowProps = {
  product: ProductSearchResult;
  /** Carts that already hold this product. */
  inCarts: ProductInCart[];
  onAdd?: () => void;
};

/** "Dairy · $ 1.890", "Produce · $ 2.600 / kg", or "No price yet". */
function metaLine(product: ProductSearchResult) {
  const price =
    product.price === null
      ? 'No price yet'
      : `${formatPrice(product.price, product.currency)}${product.weighable ? ' / kg' : ''}`;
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
export function ProductRow({ product, inCarts, onAdd }: ProductRowProps) {
  const colors = useColors();
  const inCart = inCarts.length > 0;
  const pastel = categoryColorFor(product.categoryPath);

  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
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
