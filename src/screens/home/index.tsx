import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCarts } from '@/api/carts';
import type { CartSummary } from '@/api/types';
import { useAuth } from '@/auth/auth-provider';
import { ThemedText } from '@/components/themed-text';
import { ApiError } from '@/lib/api';
import { cartColorsById } from '@/lib/cart';
import { fonts, radius, sizes, spacing, useColors } from '@/theme';

import { CART_TILE_MIN_HEIGHT, CartTile } from './cart-tile';
import { FeatureCartCard } from './feature-cart-card';
import { AddCartTile } from './add-cart-tile';
import { AskTitaButton } from '@/components/ask-tita-button';
import { ScanFab } from '@/components/scan-fab';
import { SearchBar } from './search-bar';

type HomeProps = {
  onOpenCart?: (cartId: string) => void;
  /** The "Add cart" tile: create or join a cart. */
  onAddCart?: () => void;
  onSearch?: () => void;
  onScan?: () => void;
  onProfile?: () => void;
  /** The "Ask Tita" button, below Scan. */
  onAssistant?: () => void;
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function errorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 0) {
    return "Can't reach Titalis. Check your connection.";
  }
  return "Couldn't load your carts.";
}

/** Pairs items into rows of two for the grid. */
function rowsOfTwo<T>(items: T[]): [T, T | undefined][] {
  const rows: [T, T | undefined][] = [];
  for (let i = 0; i < items.length; i += 2) rows.push([items[i], items[i + 1]]);
  return rows;
}

/** Home: a summary of the user's carts. Source: "Home · carts summary" artboard. */
export function Home({ onOpenCart, onAddCart, onSearch, onScan, onProfile, onAssistant }: HomeProps) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { user } = useAuth();

  const carts = useCarts();
  const cartList = carts.data;

  // Only the pull-to-refresh gesture shows the spinner, not background refetches.
  const [pulling, setPulling] = useState(false);
  const refresh = async () => {
    setPulling(true);
    try {
      await carts.refetch();
    } finally {
      setPulling(false);
    }
  };

  // Backend order: the favorite first (the "Main cart" card), then the rest oldest first,
  // so new carts go to the end of the grid. Without a favorite, the oldest cart is the main cart.
  const [featured, ...others] = cartList ?? [];
  const colorsById = cartColorsById(cartList ?? []);
  const gridItems: (CartSummary | 'new')[] = [...others, 'new'];
  // "Ask Tita" at the bottom right, and Scan right above it, 12 dp apart.
  const fabBottom = insets.bottom + spacing.xl;
  const scanBottom = fabBottom + sizes.fabExtended + spacing.md;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.searchArea, { paddingTop: insets.top + spacing.md }]}>
        <SearchBar
          userName={user?.name ?? null}
          onSearchPress={onSearch}
          onProfilePress={onProfile}
        />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          // Room for both buttons so they never cover the last row.
          { paddingBottom: scanBottom + sizes.fabExtended + spacing.xl },
        ]}
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
      >
        <View style={styles.header}>
          <ThemedText variant="bodyMedium" color="onSurfaceVariant">
            {WEEKDAYS[new Date().getDay()]}
            {cartList ? ` · ${cartList.length} ${cartList.length === 1 ? 'cart' : 'carts'}` : ''}
          </ThemedText>
          <ThemedText variant="headlineMedium" accessibilityRole="header" style={styles.title}>
            Your carts
          </ThemedText>
        </View>

        {cartList === undefined ? (
          carts.isError ? (
            <ErrorState message={errorMessage(carts.error)} onRetry={() => carts.refetch()} />
          ) : (
            <HomeSkeleton />
          )
        ) : (
          <>
            {carts.isError ? (
              <InlineError message="Couldn't refresh. Showing your saved carts." onRetry={() => carts.refetch()} />
            ) : null}

            {featured ? (
              <FeatureCartCard
                cart={featured}
                onPress={onOpenCart ? () => onOpenCart(featured.id) : undefined}
              />
            ) : (
              <EmptyState />
            )}

            <View style={styles.grid}>
              {rowsOfTwo(gridItems).map(([left, right]) => (
                <View key={left === 'new' ? 'new' : left.id} style={styles.row}>
                  {[left, right].map((item) => (
                    // Equal-width cells. The tiles can't share the row directly: Yoga never
                    // sizes an item below its padding, so a padded cart tile next to the
                    // unpadded "Add cart" tile came out wider.
                    <View key={item === undefined ? 'spacer' : item === 'new' ? 'new' : item.id} style={styles.cell}>
                      {item === undefined ? null : item === 'new' ? (
                        <AddCartTile onPress={onAddCart} />
                      ) : (
                        <CartTile
                          cart={item}
                          color={colorsById[item.id]}
                          onPress={onOpenCart ? () => onOpenCart(item.id) : undefined}
                        />
                      )}
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <ScanFab bottom={scanBottom} onPress={onScan} />
      <AskTitaButton bottom={fabBottom} onPress={onAssistant} />
    </View>
  );
}

function HomeSkeleton() {
  const colors = useColors();
  const block = { backgroundColor: colors.surfaceContainerHigh };
  return (
    <View
      style={styles.skeleton}
      accessible
      accessibilityLabel="Loading your carts"
      accessibilityRole="progressbar"
    >
      <View style={[styles.skeletonFeature, block]} />
      <View style={styles.row}>
        <View style={[styles.skeletonTile, block]} />
        <View style={[styles.skeletonTile, block]} />
      </View>
    </View>
  );
}

function EmptyState() {
  const colors = useColors();
  return (
    <View style={[styles.empty, { backgroundColor: colors.card }]}>
      <ThemedText variant="titleMedium">No carts yet</ThemedText>
      <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={styles.centered}>
        Create a cart for your weekly shop, then share it with the people you live with.
      </ThemedText>
    </View>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const colors = useColors();
  return (
    <View style={[styles.empty, { backgroundColor: colors.card }]} accessibilityRole="alert">
      <ThemedText variant="titleMedium">{message}</ThemedText>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({ pressed }) => [styles.retry, { backgroundColor: colors.primary }, pressed && { opacity: 0.85 }]}
      >
        <ThemedText variant="labelLarge" color="onPrimary">
          Try again
        </ThemedText>
      </Pressable>
    </View>
  );
}

function InlineError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const colors = useColors();
  return (
    <View style={[styles.inlineError, { backgroundColor: colors.errorContainer }]} accessibilityRole="alert">
      <ThemedText variant="bodyMedium" color="onErrorContainer" style={styles.flex}>
        {message}
      </ThemedText>
      <Pressable accessibilityRole="button" onPress={onRetry} hitSlop={12}>
        <ThemedText variant="labelLarge" color="onErrorContainer">
          Retry
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchArea: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  content: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  header: {
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
  },
  title: {
    fontFamily: fonts.bold,
    letterSpacing: -0.28,
  },
  grid: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cell: {
    flex: 1,
  },
  skeleton: {
    gap: spacing.xl,
  },
  skeletonFeature: {
    height: 172,
    borderRadius: radius.xl,
  },
  skeletonTile: {
    flex: 1,
    height: CART_TILE_MIN_HEIGHT,
    borderRadius: radius.cartCard,
  },
  empty: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  centered: {
    textAlign: 'center',
  },
  retry: {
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
  flex: {
    flex: 1,
  },
});
