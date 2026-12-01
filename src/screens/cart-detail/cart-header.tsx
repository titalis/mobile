import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CartDetail } from '@/api/types';
import { ArrowLeftIcon, MoreVerticalIcon, PersonAddIcon, StarIcon } from '@/components/icons';
import { MemberAvatars } from '@/components/member-avatars';
import { ThemedText } from '@/components/themed-text';
import { estimateLabel, membersLabel, unpricedLabel } from '@/lib/cart';
import { formatItemCount } from '@/lib/format';
import { fonts, radius, sizes, spacing, tabularNums, useColors } from '@/theme';

type CartHeaderProps = {
  /** Shown before the cart loads (from the carts list). */
  name: string | undefined;
  cart: CartDetail | undefined;
  myUserId: string | undefined;
  onBack: () => void;
  /** Shown once the cart has loaded. Omit to hide the star (e.g. a deleted cart). */
  onToggleFavorite?: () => void;
  /** Shown once the cart has loaded: creates an invite and opens the share sheet. */
  onShare?: () => void;
  /** The invite is being created. */
  sharing?: boolean;
  /** "More options" (three dots). Shown only to the cart's owner, once the cart has loaded. */
  onMoreOptions?: () => void;
};

/** Where the "More options" menu opens: under the header's buttons, relative to the top safe area. */
export const HEADER_MENU_OFFSET = { top: spacing.sm + sizes.minTouchTarget, right: spacing.md };

/** The dark green top of a cart: name, who's in it, and the estimated total. */
export function CartHeader({ name, cart, myUserId, onBack, onToggleFavorite, onShare, sharing = false, onMoreOptions }: CartHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  // "—" while loading.
  const total = cart ? estimateLabel(cart) : '—';
  const unpriced = cart ? unpricedLabel(cart.estimate) : null;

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
        <View style={styles.actions}>
          {cart && onShare ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share cart"
              accessibilityHint="Sends an invite link to join this cart"
              accessibilityState={{ busy: sharing, disabled: sharing }}
              disabled={sharing}
              onPress={onShare}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            >
              {sharing ? (
                <ActivityIndicator color={colors.onFeature} />
              ) : (
                <PersonAddIcon size={22} color={colors.onFeature} />
              )}
            </Pressable>
          ) : null}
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
          {cart?.role === 'owner' && onMoreOptions ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More options"
              onPress={onMoreOptions}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            >
              <MoreVerticalIcon size={22} color={colors.onFeature} />
            </Pressable>
          ) : null}
        </View>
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

        <View style={styles.totals} accessible accessibilityLabel={`Estimated total ${total}${unpriced ? `, ${unpriced}` : ''}${cart ? `, ${formatItemCount(cart.itemCount)}` : ''}`}>
          <View>
            <ThemedText variant="bodyMedium" style={{ color: colors.featureLabelMuted }}>
              Estimated total
            </ThemedText>
            <ThemedText variant="displaySmall" style={[styles.amount, tabularNums, { color: colors.onFeature }]}>
              {total}
            </ThemedText>
            {unpriced ? (
              <ThemedText variant="bodySmall" style={{ color: colors.featureLabelMuted }}>
                {unpriced}
              </ThemedText>
            ) : null}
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
  actions: {
    flexDirection: 'row',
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
