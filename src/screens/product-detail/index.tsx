import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCartItemActions, useCarts, useProductsInCarts } from '@/api/carts';
import { AddToCartSheet, quantityStep, stepperQuantity } from '@/components/add-to-cart-sheet';
import { ArrowLeftIcon, CartIcon, ChevronDownIcon, ImageIcon, MinusIcon, PlusIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { formatQuantity } from '@/lib/format';
import { cheapestOffer, pastelFor } from '@/lib/product';
import { rememberedProduct } from '@/lib/product-summary';
import { fonts, radius, shadows, sizes, spacing, tabularNums, useColors } from '@/theme';

import { offerPrice, Prices } from './prices';

type ProductDetailProps = {
  productId: string;
  /** The cart the screen was opened from; the bottom bar acts on it. */
  cartId?: string;
  onBack: () => void;
};

const BAR_HEIGHT = 92;

/**
 * One product's prices at every store, and its quantity in a cart.
 * Source: "Product detail · prices by store". Shows only what the list that
 * opened it already had (see `ProductSummary`), so it makes no request of its own.
 */
export function ProductDetail({ productId, cartId, onBack }: ProductDetailProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const product = rememberedProduct(productId);

  const carts = useCarts();
  const cartList = carts.data ?? [];
  // Live, so the chip and stepper follow every change. In Home order: the favorite first.
  const inCarts = useProductsInCarts().get(productId) ?? [];
  const actions = useCartItemActions();
  const saving = actions.add.isPending || actions.setQuantity.isPending || actions.remove.isPending;
  const failed = actions.add.isError || actions.setQuantity.isError || actions.remove.isError;
  const [sheetOpen, setSheetOpen] = useState(false);

  // The cart the bottom bar acts on. Until the user picks one in the sheet: the cart the
  // screen was opened from, else the first cart (Home order) that holds the product.
  const [chosenId, setChosenId] = useState<string | undefined>();
  const selectedId = chosenId ?? cartId ?? inCarts[0]?.cartId;
  const target = cartList.find((c) => c.id === selectedId);
  const entry = target ? inCarts.find((c) => c.cartId === target.id) : undefined;

  if (!product) {
    return <NotAvailable onBack={onBack} />;
  }

  const best = cheapestOffer(product.offers);
  const pastel = pastelFor(product.name);

  const addTo = (id: string) => {
    setChosenId(id);
    actions.add.mutate({ cartId: id, productId });
  };
  const addToCart = () => {
    if (saving) return;
    if (target) addTo(target.id);
    else if (cartList.length === 1) addTo(cartList[0].id);
    else if (cartList.length > 1) setSheetOpen(true);
  };
  const change = (direction: 1 | -1) => {
    if (!entry || saving) return;
    const quantity = Math.round((entry.quantity + direction * quantityStep(entry.unit)) * 1000) / 1000;
    if (quantity <= 0) actions.remove.mutate({ cartId: entry.cartId, productId });
    else actions.setQuantity.mutate({ cartId: entry.cartId, productId, quantity });
  };

  // "In Roseti · 2×", "· +1 more" when other carts hold it too. "Not in Super" after removing it there.
  const others = inCarts.filter((c) => c.cartId !== target?.id).length;
  const chipLabel = target
    ? `${entry ? `In ${target.name} · ${formatQuantity(entry.quantity, entry.unit)}` : `Not in ${target.name}`}${
        others > 0 ? ` · +${others} more` : ''
      }`
    : null;
  const quantity = entry ? stepperQuantity(entry.quantity, entry.unit) : '';

  const details = [
    ['Barcode (EAN)', product.ean],
    ['Brand', product.brand],
    ['Store code (PLU)', product.plu],
  ].filter((row): row is [string, string] => !!row[1]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingBottom: BAR_HEIGHT + insets.bottom + spacing.xl }}>
        <View style={[styles.hero, { backgroundColor: colors.card, paddingTop: insets.top + 64 }]}>
          {product.image ? (
            <Image source={product.image} contentFit="contain" style={styles.photo} accessible={false} transition={150} />
          ) : (
            <View style={[styles.photo, styles.placeholder, { backgroundColor: pastel.background }]}>
              <ImageIcon size={40} color={pastel.ink} />
            </View>
          )}
        </View>

        <View style={styles.body}>
          <View style={styles.titles}>
            {product.brand ? (
              <ThemedText variant="labelMedium" color="primary" style={styles.brand}>
                {product.brand}
              </ThemedText>
            ) : null}
            <ThemedText variant="titleLarge" accessibilityRole="header" style={styles.bold}>
              {product.name}
            </ThemedText>
            <View style={styles.chips}>
              <View style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.outlineVariant }]}>
                <ThemedText variant="titleSmall">{product.weighable ? 'Sold by weight' : 'Sold per unit'}</ThemedText>
              </View>
              {chipLabel ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={chipLabel}
                  accessibilityHint="Shows every cart, to add it to another or change which cart the buttons below use"
                  onPress={() => setSheetOpen(true)}
                  style={({ pressed }) => [
                    styles.chip,
                    styles.inCartChip,
                    { backgroundColor: colors.secondaryContainer },
                    pressed && styles.pressed,
                  ]}
                >
                  <CartIcon size={16} color={colors.onSecondaryContainer} strokeWidth={2.2} />
                  <ThemedText variant="titleSmall" color="onSecondaryContainer" style={tabularNums}>
                    {chipLabel}
                  </ThemedText>
                  <ChevronDownIcon size={16} color={colors.onSecondaryContainer} />
                </Pressable>
              ) : null}
            </View>
          </View>

          <Prices offers={product.offers} weighable={product.weighable} />

          {details.length > 0 ? (
            <View style={styles.section}>
              <ThemedText variant="titleMedium" accessibilityRole="header" style={[styles.bold, styles.sectionTitle]}>
                Details
              </ThemedText>
              <View style={[styles.details, { backgroundColor: colors.card }]}>
                {details.map(([label, value], index) => (
                  <View
                    key={label}
                    accessible
                    accessibilityLabel={`${label}: ${value}`}
                    style={[styles.detailRow, index > 0 && { borderTopWidth: 1, borderTopColor: colors.surfaceContainer }]}
                  >
                    <ThemedText variant="bodyMedium" color="onSurfaceVariant">
                      {label}
                    </ThemedText>
                    <ThemedText variant="titleSmall" style={[styles.detailValue, tabularNums]}>
                      {value}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.topBar, { top: insets.top + spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.roundButton, { backgroundColor: colors.card }, pressed && styles.pressed]}
        >
          <ArrowLeftIcon color={colors.onSurface} />
        </Pressable>
      </View>

      <AddToCartSheet
        visible={sheetOpen}
        product={product}
        onClose={() => setSheetOpen(false)}
        selectedCartId={target?.id}
        onSelectCart={setChosenId}
      />

      <View style={[styles.bar, { backgroundColor: colors.card, paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.flexShrink}>
          {target ? (
            <>
              <ThemedText variant="titleMedium" numberOfLines={1} style={styles.bold}>
                In {target.name}
              </ThemedText>
              <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={tabularNums}>
                Best price {best ? offerPrice(best, product.weighable) : '—'}
              </ThemedText>
            </>
          ) : (
            <>
              <ThemedText variant="bodyMedium" color="onSurfaceVariant">
                Best price
              </ThemedText>
              <ThemedText variant="titleLarge" style={[styles.bold, tabularNums]}>
                {best ? offerPrice(best, product.weighable) : 'No price yet'}
              </ThemedText>
            </>
          )}
          {failed ? (
            <ThemedText variant="bodySmall" color="error" accessibilityRole="alert">
              Couldn’t save. Try again.
            </ThemedText>
          ) : null}
        </View>

        {entry && target ? (
          <View style={[styles.stepper, { backgroundColor: colors.secondaryContainer }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`One less in ${target.name}`}
              disabled={saving}
              onPress={() => change(-1)}
              style={({ pressed }) => [styles.stepperButton, { backgroundColor: colors.card }, (pressed || saving) && styles.pressed]}
            >
              <MinusIcon size={18} color={colors.onSecondaryContainer} strokeWidth={2.5} />
            </Pressable>
            <ThemedText
              variant="titleMedium"
              color="onSecondaryContainer"
              accessibilityLiveRegion="polite"
              accessibilityLabel={`${quantity} in ${target.name}`}
              style={[styles.quantity, styles.bold, tabularNums]}
            >
              {quantity}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`One more in ${target.name}`}
              disabled={saving}
              onPress={() => change(1)}
              style={({ pressed }) => [styles.stepperButton, { backgroundColor: colors.primary }, (pressed || saving) && styles.pressed]}
            >
              <PlusIcon size={18} color={colors.onPrimary} strokeWidth={2.5} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={target ? `Add to ${target.name}` : 'Add to cart'}
            disabled={saving || cartList.length === 0}
            onPress={addToCart}
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: colors.primary },
              (pressed || saving || cartList.length === 0) && styles.pressed,
            ]}
          >
            <PlusIcon size={20} color={colors.onPrimary} strokeWidth={2.5} />
            <ThemedText variant="titleMedium" color="onPrimary">
              Add to cart
            </ThemedText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function NotAvailable({ onBack }: { onBack: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, styles.notAvailable, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={[styles.message, { backgroundColor: colors.card }]} accessibilityRole="alert">
        <ThemedText variant="titleMedium" style={styles.centered}>
          This product isn’t available
        </ThemedText>
        <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={styles.centered}>
          Open it again from search or a cart.
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.messageButton, { backgroundColor: colors.primary }, pressed && styles.pressed]}
        >
          <ThemedText variant="labelLarge" color="onPrimary">
            Back
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  photo: {
    width: 220,
    height: 220,
    borderRadius: radius.cartCard,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingTop: 20,
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  titles: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  brand: {
    textTransform: 'uppercase',
  },
  bold: {
    fontFamily: fonts.bold,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  chip: {
    height: 32,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    justifyContent: 'center',
  },
  inCartChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: spacing.sm,
    borderWidth: 0,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    marginHorizontal: spacing.xs,
  },
  details: {
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.md,
  },
  detailValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  topBar: {
    position: 'absolute',
    left: spacing.sm,
  },
  roundButton: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.card,
  },
  pressed: {
    opacity: 0.7,
  },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    boxShadow: '0 -2px 16px rgba(24, 29, 19, 0.10)',
  },
  flexShrink: {
    flexShrink: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    padding: spacing.xs,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    minWidth: 40,
    textAlign: 'center',
  },
  addButton: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
  },
  notAvailable: {
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  message: {
    borderRadius: radius.card,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  centered: {
    textAlign: 'center',
  },
  messageButton: {
    marginTop: spacing.sm,
    minHeight: sizes.button,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
