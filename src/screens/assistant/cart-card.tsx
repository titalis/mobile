import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import type { CartDetail, CartItem } from '@/api/types';
import { CartIcon, ChevronRightIcon, ImageIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { pastelFor } from '@/lib/product';
import { fonts, lightColors, radius, spacing } from '@/theme';

import { assistantColors as c } from './colors';

/** Board: 148 dp cards, 12 dp apart, in a row with 16 dp insets on both ends. */
const CARD_WIDTH = 148;
const CARD_GAP = 12;
const INSET = spacing.lg;
/** The cards are white on the assistant's fixed dark green, so they use the light colours. */
const ink = lightColors;

type CartCardProps = {
  cart: CartDetail;
  /** A product's card: its product screen, on this cart. */
  onOpenProduct: (item: CartItem) => void;
  /** The last card, "Open cart". */
  onOpenCart: () => void;
};

/**
 * A cart in the assistant's answer (a `cart` block from `POST /chat/v2`), drawn like the
 * product row on the "Assistant · products at Coto" board: the cart's products as white
 * cards in a sideways row, each with only its photo and name. The row scrolls sideways and
 * snaps to each card. Tapping a product opens its product screen; the last card opens the cart.
 */
export function CartCard({ cart, onOpenProduct, onOpenCart }: CartCardProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // Edge to edge: the conversation has 16 dp side padding, the row brings its own.
      style={styles.row}
      contentContainerStyle={styles.rowContent}
      snapToInterval={CARD_WIDTH + CARD_GAP}
      snapToAlignment="start"
      decelerationRate="fast"
      accessibilityRole="list"
      accessibilityLabel={`${cart.name}, ${cart.items.length} products`}
    >
      {cart.items.map((item) => {
        const pastel = pastelFor(item.name);
        return (
          <Pressable
            key={item.productId}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            accessibilityHint="Shows its prices by store"
            onPress={() => onOpenProduct(item)}
            style={({ pressed }) => [styles.card, { backgroundColor: ink.card }, pressed && styles.pressed]}
          >
            {item.imageUrl ? (
              <Image
                source={item.imageUrl}
                contentFit="contain"
                style={[styles.photo, { backgroundColor: ink.card }]}
                accessible={false}
                transition={150}
              />
            ) : (
              <View style={[styles.photo, styles.placeholder, { backgroundColor: pastel.background }]}>
                <ImageIcon size={28} color={pastel.ink} />
              </View>
            )}
            <ThemedText variant="titleSmall" numberOfLines={2} style={[styles.name, { color: ink.onSurface }]}>
              {item.name}
            </ThemedText>
          </Pressable>
        );
      })}
      {/* Last card: the whole cart. Outlined on the dark green, like the "Type instead" button. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open cart ${cart.name}`}
        onPress={onOpenCart}
        style={({ pressed }) => [styles.card, styles.openCard, pressed && styles.pressed]}
      >
        <View style={[styles.openIcon, { backgroundColor: c.avatar }]}>
          <CartIcon size={26} color={c.accent} />
        </View>
        <View style={styles.openText}>
          <ThemedText variant="titleSmall" numberOfLines={2} style={[styles.bold, { color: c.text }]}>
            Open {cart.name}
          </ThemedText>
          <ChevronRightIcon size={18} color={c.text} />
        </View>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    marginHorizontal: -INSET,
  },
  rowContent: {
    gap: CARD_GAP,
    paddingHorizontal: INSET,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  card: {
    width: CARD_WIDTH,
    padding: spacing.sm,
    gap: 10,
    borderRadius: radius.card,
  },
  pressed: {
    opacity: 0.9,
  },
  openCard: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.surfaceBorder,
  },
  openIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openText: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  bold: {
    fontFamily: fonts.bold,
    textAlign: 'center',
    flexShrink: 1,
  },
  photo: {
    height: 104,
    borderRadius: 14,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: fonts.semiBold,
    minHeight: 40,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
  },
});
