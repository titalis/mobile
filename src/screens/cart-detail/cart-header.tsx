import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CartDetail } from '@/api/types';
import { ArrowLeftIcon, StarIcon } from '@/components/icons';
import { MemberAvatars } from '@/components/member-avatars';
import { ThemedText } from '@/components/themed-text';
import { estimatedTotal, membersLabel } from '@/lib/cart';
import { formatItemCount, formatPrice } from '@/lib/format';
import { fonts, radius, sizes, spacing, tabularNums, useColors } from '@/theme';

type CartHeaderProps = {
  /** Shown before the cart loads (from the carts list). */
  name: string | undefined;
  cart: CartDetail | undefined;
  myUserId: string | undefined;
  onBack: () => void;
  /** Shown once the cart has loaded. Omit to hide the star (e.g. a deleted cart). */
  onToggleFavorite?: () => void;
};

/** "$ 48.300"; "$ 0" for an empty cart; "—" while loading or when no store has prices. */
function totalLabel(cart: CartDetail | undefined) {
  if (!cart) return '—';
  const estimate = estimatedTotal(cart);
  if (estimate) return formatPrice(estimate.total, estimate.currency);
  return cart.items.length === 0 ? formatPrice(0) : '—';
}

/** The dark green top of a cart: name, who's in it, and the estimated total. */
export function CartHeader({ name, cart, myUserId, onBack, onToggleFavorite }: CartHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const total = totalLabel(cart);

  return (
    <View style={[styles.header, { backgroundColor: colors.feature, paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to your carts"
          onPress={onBack}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <ArrowLeftIcon color={colors.onFeature} />
        </Pressable>
        {cart && onToggleFavorite ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={cart.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            accessibilityState={{ selected: cart.isFavorite }}
            onPress={onToggleFavorite}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          >
            <StarIcon
              size={22}
              filled={cart.isFavorite}
              color={cart.isFavorite ? colors.featureAccent : colors.onFeature}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.body}>
        <View style={styles.titles}>
          <ThemedText
            variant="headlineMedium"
            accessibilityRole="header"
            numberOfLines={2}
            style={[styles.title, { color: colors.onFeature }]}
          >
            {cart?.name ?? name ?? ''}
          </ThemedText>
          {cart ? (
            <View style={styles.members}>
              <MemberAvatars members={cart.members} ringColor={colors.feature} size={24} />
              <ThemedText variant="bodyMedium" style={{ color: colors.featureLabelMuted }} numberOfLines={1}>
                {membersLabel(cart.members, myUserId)}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <View style={styles.totals} accessible accessibilityLabel={`Estimated total ${total}${cart ? `, ${formatItemCount(cart.itemCount)}` : ''}`}>
          <View>
            <ThemedText variant="bodyMedium" style={{ color: colors.featureLabelMuted }}>
              Estimated total
            </ThemedText>
            <ThemedText variant="displaySmall" style={[styles.amount, tabularNums, { color: colors.onFeature }]}>
              {total}
            </ThemedText>
          </View>
          {cart ? (
            <ThemedText variant="titleMedium" style={[styles.count, tabularNums, { color: colors.featureLabelMuted }]}>
              {formatItemCount(cart.itemCount)}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.sm,
    paddingBottom: 20,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconButton: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  body: {
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  titles: {
    gap: 6,
  },
  title: {
    fontFamily: fonts.bold,
    letterSpacing: -0.28,
  },
  members: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  totals: {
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
