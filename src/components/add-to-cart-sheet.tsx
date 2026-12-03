import { Image } from 'expo-image';
import { useState } from 'react';
import { RNHostView } from '@expo/ui';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCartItemActions, useCarts, useProductsInCarts } from '@/api/carts';
import type { CartItemUnit } from '@/api/types';
import { CartIcon, CheckIcon, ImageIcon, MinusIcon, PlusIcon } from '@/components/icons';
import { NativeSheet } from '@/components/native-sheet';
import { ThemedText } from '@/components/themed-text';
import { cartColorsById } from '@/lib/cart';
import { formatItemCount, formatPrice, formatQuantity } from '@/lib/format';
import { cheapestOffer, pastelFor } from '@/lib/product';
import type { ProductSummary } from '@/lib/product-summary';
import { fonts, radius, sizes, spacing, tabularNums, useColors } from '@/theme';

/** How much one tap of − / + changes a quantity. */
export const KG_STEP = 0.5;

export function quantityStep(unit: CartItemUnit) {
  return unit === 'kg' ? KG_STEP : 1;
}

/** "2" for units, "1,5 kg" for weighable products: what a stepper shows. */
export function stepperQuantity(quantity: number, unit: CartItemUnit) {
  return unit === 'kg' ? formatQuantity(quantity, 'kg') : String(quantity);
}

type AddToCartSheetProps = {
  visible: boolean;
  product: ProductSummary;
  onClose: () => void;
  /**
   * The product screen passes these: tapping a cart, or changing its quantity, selects it
   * (with a check mark), and the screen's bottom bar then acts on that cart.
   */
  selectedCartId?: string;
  onSelectCart?: (cartId: string) => void;
};

/**
 * "Add to a cart": every cart with the product's quantity in it. Changes save right away.
 * Source: "Sheet · already in a cart" and "Sheet · not in any cart" boards.
 */
export function AddToCartSheet({ visible, product, onClose, selectedCartId, onSelectCart }: AddToCartSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  // The native sheet doesn't limit its React Native content's width, so long names would
  // run off the edge instead of wrapping. Pin the content to the screen width.
  const { width } = useWindowDimensions();
  const carts = useCarts().data ?? [];
  const colorsById = cartColorsById(carts);
  const inCarts = useProductsInCarts().get(product.id) ?? [];
  const actions = useCartItemActions();
  // Per cart, so each row shows its own progress and error.
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const selecting = !!onSelectCart;

  const unit: CartItemUnit = product.weighable ? 'kg' : 'unit';
  const best = cheapestOffer(product.offers);
  const price = best ? `${formatPrice(best.price, best.currency)}${product.weighable ? ' / kg' : ''}` : 'No price yet';
  const where = inCarts.length === 1 ? `in ${inCarts[0].cartName}` : inCarts.length > 1 ? `in ${inCarts.length} carts` : null;
  const pastel = pastelFor(product.name);

  const run = (cartId: string, mutate: (callbacks: { onSettled: () => void; onError: () => void }) => void) => {
    if (pending) return;
    onSelectCart?.(cartId);
    setFailed(null);
    setPending(cartId);
    mutate({ onSettled: () => setPending(null), onError: () => setFailed(cartId) });
  };
  const add = (cartId: string) =>
    run(cartId, (callbacks) =>
      actions.add.mutate({ cartId, productId: product.id }, callbacks),
    );
  const change = (cartId: string, quantity: number, direction: 1 | -1) => {
    const next = Math.round((quantity + direction * quantityStep(unit)) * 1000) / 1000;
    run(cartId, (callbacks) =>
      next <= 0
        ? actions.remove.mutate({ cartId, productId: product.id }, callbacks)
        : actions.setQuantity.mutate({ cartId, productId: product.id, quantity: next }, callbacks),
    );
  };

  return (
    // A native sheet (Material on Android, SwiftUI on iOS): drag, scrim and animation come
    // from the platform. Its React Native content goes in through one RNHostView.
    <NativeSheet isPresented={visible} onDismiss={onClose} containerColor={colors.card}>
      <RNHostView matchContents={{ vertical: true }}>
        <View accessibilityLabel="Add to a cart" style={[styles.sheet, { width, paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={styles.header}>
            {product.image ? (
              <Image source={product.image} contentFit="contain" style={styles.photo} accessible={false} />
            ) : (
              <View style={[styles.photo, styles.placeholder, { backgroundColor: pastel.background }]}>
                <ImageIcon size={24} color={pastel.ink} />
              </View>
            )}
            <View style={styles.flex}>
              <ThemedText variant="titleMedium" numberOfLines={2} style={styles.bold}>
                {product.name}
              </ThemedText>
              <ThemedText variant="bodyMedium" color="onSurfaceVariant" numberOfLines={1} style={tabularNums}>
                {where ? `${price} · ${where}` : price}
              </ThemedText>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.surfaceContainer }]} />
          <ThemedText variant="titleSmall" color="onSurfaceVariant" style={styles.prompt}>
            {inCarts.length > 0 ? 'Adjust amounts or add to another cart' : 'Choose a cart'}
          </ThemedText>

          <ScrollView nestedScrollEnabled style={styles.list} contentContainerStyle={styles.listContent}>
            {carts.map((cart, index) => {
              const entry = inCarts.find((c) => c.cartId === cart.id);
              const selected = selecting && cart.id === selectedCartId;
              const busy = pending === cart.id;
              // The first cart is the dark green "Main cart" card on Home.
              const tile =
                index === 0
                  ? { background: colors.feature, ink: colors.featureLabel }
                  : { background: colorsById[cart.id].tile, ink: colorsById[cart.id].ink };
              const sub =
                failed === cart.id
                  ? 'Couldn’t save. Try again.'
                  : entry
                    ? `${stepperQuantity(entry.quantity, entry.unit)} already in this cart`
                    : formatItemCount(cart.itemCount);

              return (
                <View
                  key={cart.id}
                  style={[
                    styles.row,
                    entry && { backgroundColor: colors.background },
                    selected && { backgroundColor: colors.secondaryContainer },
                  ]}
                >
                  <Pressable
                    accessibilityRole={selecting ? 'radio' : undefined}
                    accessibilityState={selecting ? { checked: selected } : undefined}
                    accessibilityLabel={`${cart.name}, ${sub}`}
                    accessibilityHint={selecting ? 'Uses this cart for the buttons at the bottom' : undefined}
                    disabled={!selecting}
                    onPress={() => onSelectCart?.(cart.id)}
                    style={styles.rowMain}
                  >
                    <View style={[styles.tile, { backgroundColor: tile.background }]}>
                      <CartIcon size={20} color={tile.ink} />
                    </View>
                    <View style={styles.flex}>
                      <View style={styles.nameRow}>
                        <ThemedText variant="titleMedium" numberOfLines={1} style={[styles.bold, styles.flexShrink]}>
                          {cart.name}
                        </ThemedText>
                        {selected ? <CheckIcon size={18} color={colors.primary} /> : null}
                      </View>
                      <ThemedText
                        variant="bodyMedium"
                        color={failed === cart.id ? 'error' : 'onSurfaceVariant'}
                        numberOfLines={1}
                        style={tabularNums}
                      >
                        {sub}
                      </ThemedText>
                    </View>
                  </Pressable>

                  {entry ? (
                    <View style={[styles.stepper, { backgroundColor: colors.secondaryContainer }]}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`One less in ${cart.name}`}
                        disabled={!!pending}
                        hitSlop={4}
                        onPress={() => change(cart.id, entry.quantity, -1)}
                        style={({ pressed }) => [
                          styles.stepperButton,
                          { backgroundColor: colors.card },
                          (pressed || !!pending) && styles.dimmed,
                        ]}
                      >
                        <MinusIcon size={16} color={colors.onSecondaryContainer} strokeWidth={2.5} />
                      </Pressable>
                      {busy ? (
                        <ActivityIndicator size="small" color={colors.onSecondaryContainer} style={styles.quantity} />
                      ) : (
                        <ThemedText
                          variant="titleSmall"
                          color="onSecondaryContainer"
                          accessibilityLiveRegion="polite"
                          style={[styles.quantity, styles.bold, tabularNums]}
                        >
                          {stepperQuantity(entry.quantity, entry.unit)}
                        </ThemedText>
                      )}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`One more in ${cart.name}`}
                        disabled={!!pending}
                        hitSlop={4}
                        onPress={() => change(cart.id, entry.quantity, 1)}
                        style={({ pressed }) => [
                          styles.stepperButton,
                          { backgroundColor: colors.primary },
                          (pressed || !!pending) && styles.dimmed,
                        ]}
                      >
                        <PlusIcon size={16} color={colors.onPrimary} strokeWidth={2.5} />
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Add to ${cart.name}`}
                      disabled={!!pending}
                      hitSlop={4}
                      onPress={() => add(cart.id)}
                      style={({ pressed }) => [
                        styles.addButton,
                        { borderColor: colors.outline },
                        (pressed || !!pending) && styles.dimmed,
                      ]}
                    >
                      {busy ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <>
                          <PlusIcon size={18} color={colors.primary} strokeWidth={2.5} />
                          <ThemedText variant="labelLarge" color="primary">
                            Add
                          </ThemedText>
                        </>
                      )}
                    </Pressable>
                  )}
                </View>
              );
            })}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [styles.done, { backgroundColor: colors.primary }, pressed && styles.dimmed]}
          >
            <ThemedText variant="titleMedium" color="onPrimary" style={styles.bold}>
              Done
            </ThemedText>
          </Pressable>
        </View>
      </RNHostView>
    </NativeSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingTop: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  photo: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  flexShrink: {
    flexShrink: 1,
  },
  bold: {
    fontFamily: fonts.bold,
  },
  divider: {
    height: 1,
  },
  prompt: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  list: {
    flexGrow: 0,
    // Several carts fit; more scroll inside the sheet.
    maxHeight: 360,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    gap: spacing.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
    paddingRight: spacing.md,
    borderRadius: radius.lg,
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingLeft: spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  tile: {
    width: sizes.tile,
    height: sizes.tile,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    padding: spacing.xs,
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    minWidth: 36,
    textAlign: 'center',
  },
  addButton: {
    height: 40,
    minWidth: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.md,
    paddingRight: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.full,
  },
  done: {
    marginTop: spacing.md,
    marginHorizontal: spacing.xl,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: {
    opacity: 0.7,
  },
});
