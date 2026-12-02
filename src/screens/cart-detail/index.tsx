import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart, useCartItemActions, useCarts, useCreateInvite, useDeleteCart, useFavoriteCart, useRemoveCartItem } from '@/api/carts';
import { useAuth } from '@/auth/auth-provider';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ArrowLeftIcon, PersonAddIcon, TrashIcon } from '@/components/icons';
import { Menu, MenuItem, MenuSeparator } from '@/components/menu';
import { ScanFab } from '@/components/scan-fab';
import { Snackbar } from '@/components/snackbar';
import { Shimmer } from '@/components/shimmer';
import { ThemedText } from '@/components/themed-text';
import type { CartItem } from '@/api/types';
import { ApiError } from '@/lib/api';
import { deleteCartMessage, preferredStore } from '@/lib/cart';
import { inviteMessage } from '@/lib/invite';
import { radius, sizes, spacing, tabularNums, useColors } from '@/theme';

import { AddItemField } from './add-item-field';
import { CartHeader, HEADER_MENU_OFFSET } from './cart-header';
import { CART_ITEM_ROW_MIN_HEIGHT, CartItemRow } from './cart-item-row';
import { ROW_LAYOUT, SwipeToDelete } from './swipe-to-delete';

type CartDetailProps = {
  cartId: string;
  onBack: () => void;
  /** Scan into this cart. */
  onScan: () => void;
  /** Tapping an item: opens its product detail. */
  onOpenProduct?: (item: CartItem) => void;
  /** The cart was deleted: leave its screen. */
  onDeleted: () => void;
  /** "Add an item": opens search, which adds to this cart. */
  onAddItem: () => void;
};

function errorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 0) return "Can't reach Titalis. Check your connection.";
  return "Couldn't load this cart.";
}

/** One cart: who's in it, its estimated total and its products. Source: "Cart detail" board. */
export function CartDetail({ cartId, onBack, onScan, onOpenProduct, onDeleted, onAddItem }: CartDetailProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const carts = useCarts();
  const cart = useCart(cartId);
  const summary = carts.data?.find((c) => c.id === cartId);
  const detail = cart.data;
  const favorite = useFavoriteCart();
  const toggleFavorite = () => {
    if (!detail || favorite.isPending) return;
    favorite.mutate({ cartId, favorite: !detail.isFavorite });
  };

  // "Share cart": a new invite every time, since the backend can't show a code again.
  const invite = useCreateInvite();
  const share = () => {
    if (!detail || invite.isPending) return;
    invite.mutate(cartId, {
      onSuccess: ({ code }) => {
        // Closing the share sheet without sending is fine: the unused invite just expires.
        Share.share({ message: inviteMessage(detail.name, code) }).catch(() => {});
      },
    });
  };

  // "More options" menu and the delete confirmation. Only one shows at a time.
  const [overlay, setOverlay] = useState<'menu' | 'delete' | null>(null);
  const deleteCart = useDeleteCart();
  const askDelete = () => {
    deleteCart.reset();
    setOverlay('delete');
  };
  const confirmDelete = () => {
    if (deleteCart.isPending) return;
    deleteCart.mutate(cartId, {
      onSuccess: () => {
        setOverlay(null);
        onDeleted();
      },
    });
  };

  // Swipe to delete: the item leaves right away; "Undo" adds it back with its quantity.
  const removeItem = useRemoveCartItem();
  const itemActions = useCartItemActions();
  const [removed, setRemoved] = useState<{ message: string; undo?: () => void } | null>(null);
  const hideRemoved = useCallback(() => setRemoved(null), []);
  const deleteItem = (item: CartItem) => {
    setRemoved({
      message: `${item.name} removed`,
      undo: () => itemActions.add.mutate({ cartId, productId: item.productId, quantity: item.quantity }),
    });
    removeItem.mutate(
      { cartId, productId: item.productId },
      { onError: () => setRemoved({ message: `Couldn’t remove ${item.name}. Try again.` }) },
    );
  };

  // Only the pull gesture shows the spinner, not background refetches.
  const [pulling, setPulling] = useState(false);
  const refresh = async () => {
    setPulling(true);
    try {
      await Promise.all([cart.refetch(), carts.refetch()]);
    } finally {
      setPulling(false);
    }
  };

  // Deleted, or the user was removed from it.
  const gone = cart.error instanceof ApiError && cart.error.status === 404;
  // The store whose prices the rows show. The header total is `detail.estimate` instead.
  const store = detail ? preferredStore(detail) : null;
  const fabBottom = insets.bottom + spacing.xl;

  let body;
  if (!detail) {
    body = gone ? (
      <Message title="This cart isn't available" text="It was deleted, or you're no longer a member." action="Back to your carts" onAction={onBack} />
    ) : cart.isError ? (
      <Message title={errorMessage(cart.error)} action="Try again" onAction={() => cart.refetch()} />
    ) : (
      <ItemsSkeleton />
    );
  } else if (detail.items.length === 0) {
    body = <Message title="No items yet" text="Scan a barcode to add products to this cart." />;
  } else {
    body = (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText variant="titleSmall" color="onSurfaceVariant" accessibilityRole="header">
            Items
          </ThemedText>
          <ThemedText variant="titleSmall" color="onSurfaceVariant" style={tabularNums}>
            {detail.items.length}
          </ThemedText>
        </View>
        <View style={[styles.list, { backgroundColor: colors.card }]}>
          {detail.items.map((item, index) => (
            // The divider stays on the wrapper, so it doesn't slide with the row. `layout` closes
            // the gap a deleted row leaves.
            <Animated.View
              key={item.productId}
              layout={ROW_LAYOUT}
              style={index > 0 && { borderTopWidth: 1, borderTopColor: colors.surfaceContainer }}
            >
              <SwipeToDelete onDelete={() => deleteItem(item)}>
                <CartItemRow
                  item={item}
                  store={store}
                  myUserId={user?.id}
                  first
                  onPress={onOpenProduct ? () => onOpenProduct(item) : undefined}
                  onDelete={() => deleteItem(item)}
                />
              </SwipeToDelete>
            </Animated.View>
          ))}
        </View>
        <View style={styles.hint}>
          <ArrowLeftIcon size={16} color={colors.outline} />
          <ThemedText variant="bodyMedium" style={{ color: colors.outline }}>
            Swipe an item left to remove it
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CartHeader
        name={summary?.name}
        cart={detail}
        myUserId={user?.id}
        onBack={onBack}
        onToggleFavorite={gone ? undefined : toggleFavorite}
        onShare={gone ? undefined : share}
        sharing={invite.isPending}
        onMoreOptions={gone ? undefined : () => setOverlay('menu')}
      />

      <Menu
        visible={overlay === 'menu'}
        onClose={() => setOverlay(null)}
        label="Cart options"
        top={insets.top + HEADER_MENU_OFFSET.top}
        right={HEADER_MENU_OFFSET.right}
      >
        <MenuItem
          label="Share cart"
          icon={(color) => <PersonAddIcon size={22} color={color} />}
          onPress={() => {
            setOverlay(null);
            share();
          }}
        />
        <MenuSeparator />
        <MenuItem label="Delete cart" destructive icon={(color) => <TrashIcon size={22} color={color} />} onPress={askDelete} />
      </Menu>

      {detail ? (
        <ConfirmDialog
          visible={overlay === 'delete'}
          icon={(color) => <TrashIcon size={22} color={color} />}
          title={`Delete ${detail.name}?`}
          message={deleteCartMessage(detail, user?.id)}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setOverlay(null)}
          pending={deleteCart.isPending}
          error={deleteCart.isError ? 'Couldn’t delete the cart. Try again.' : null}
        />
      ) : null}

      <ScrollView
        contentContainerStyle={[
          styles.content,
          // Room for the Scan button so it never covers the last row.
          { paddingBottom: fabBottom + sizes.fabExtended + spacing.xl },
        ]}
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
      >
        {!gone ? <AddItemField onPress={onAddItem} /> : null}
        {favorite.isError && favorite.variables && !gone ? (
          <View style={[styles.inlineError, { backgroundColor: colors.errorContainer }]} accessibilityRole="alert">
            <ThemedText variant="bodyMedium" color="onErrorContainer" style={styles.flex}>
              {favorite.variables.favorite ? 'Couldn’t add it to your favorites.' : 'Couldn’t remove it from your favorites.'}
            </ThemedText>
            <Pressable accessibilityRole="button" onPress={() => favorite.mutate(favorite.variables!)} hitSlop={12}>
              <ThemedText variant="labelLarge" color="onErrorContainer">
                Retry
              </ThemedText>
            </Pressable>
          </View>
        ) : null}
        {invite.isError && !gone ? (
          <View style={[styles.inlineError, { backgroundColor: colors.errorContainer }]} accessibilityRole="alert">
            <ThemedText variant="bodyMedium" color="onErrorContainer" style={styles.flex}>
              Couldn’t create an invite.
            </ThemedText>
            <Pressable accessibilityRole="button" onPress={share} hitSlop={12}>
              <ThemedText variant="labelLarge" color="onErrorContainer">
                Retry
              </ThemedText>
            </Pressable>
          </View>
        ) : null}
        {detail && cart.isError && !gone ? (
          <View style={[styles.inlineError, { backgroundColor: colors.errorContainer }]} accessibilityRole="alert">
            <ThemedText variant="bodyMedium" color="onErrorContainer" style={styles.flex}>
              Couldn’t refresh. Showing the last saved cart.
            </ThemedText>
            <Pressable accessibilityRole="button" onPress={() => cart.refetch()} hitSlop={12}>
              <ThemedText variant="labelLarge" color="onErrorContainer">
                Retry
              </ThemedText>
            </Pressable>
          </View>
        ) : null}
        {body}
      </ScrollView>

      <Snackbar
        message={removed?.message ?? null}
        actionLabel={removed?.undo ? 'Undo' : undefined}
        onAction={removed?.undo}
        onHide={hideRemoved}
        duration={3500}
        // Above the Scan button.
        bottom={fabBottom + sizes.fabExtended + spacing.md}
      />

      {!gone ? <ScanFab bottom={fabBottom} onPress={onScan} /> : null}
    </View>
  );
}

function Message({ title, text, action, onAction }: { title: string; text?: string; action?: string; onAction?: () => void }) {
  const colors = useColors();
  return (
    <View style={[styles.message, { backgroundColor: colors.card }]} accessibilityRole={action ? 'alert' : undefined}>
      <ThemedText variant="titleMedium" style={styles.centered}>
        {title}
      </ThemedText>
      {text ? (
        <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={styles.centered}>
          {text}
        </ThemedText>
      ) : null}
      {action && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.button, { backgroundColor: colors.primary }, pressed && { opacity: 0.85 }]}
        >
          <ThemedText variant="labelLarge" color="onPrimary">
            {action}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

const SKELETON_ROWS = [70, 55, 62, 48];

function ItemsSkeleton() {
  const colors = useColors();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading the cart" style={styles.section}>
      <Shimmer width={64} height={14} borderRadius={radius.xs} style={styles.skeletonLabel} />
      <View style={[styles.list, { backgroundColor: colors.card }]}>
        {SKELETON_ROWS.map((width, index) => (
          <View key={index} style={styles.skeletonRow}>
            <Shimmer width={48} height={48} borderRadius={radius.md} delay={index * 90} />
            <View style={styles.flex}>
              <Shimmer width={`${width}%`} height={14} borderRadius={radius.xs} delay={index * 90} />
              <Shimmer width={`${width - 20}%`} height={12} borderRadius={radius.xs} delay={index * 90} style={styles.skeletonGap} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: 20,
  },
  section: {
    gap: spacing.sm,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: spacing.xs,
  },
  list: {
    borderRadius: radius.card,
    overflow: 'hidden',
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
  button: {
    marginTop: spacing.sm,
    minHeight: sizes.button,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  skeletonLabel: {
    marginHorizontal: spacing.xs,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: CART_ITEM_ROW_MIN_HEIGHT,
    paddingHorizontal: spacing.lg,
  },
  skeletonGap: {
    marginTop: spacing.sm,
  },
});
