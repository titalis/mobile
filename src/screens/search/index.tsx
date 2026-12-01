import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCartItemActions, useCarts, useProductsInCarts } from '@/api/carts';
import { useProductSearch } from '@/api/products';
import type { ProductSearchResult } from '@/api/types';
import { useAuth } from '@/auth/auth-provider';
import { AddToCartSheet } from '@/components/add-to-cart-sheet';
import { FadeInUp } from '@/components/fade-in-up';
import { Snackbar } from '@/components/snackbar';
import { ThemedText } from '@/components/themed-text';
import { ApiError } from '@/lib/api';
import { summaryFromSearch, type ProductSummary } from '@/lib/product-summary';
import { MIN_QUERY_LENGTH, useRecentSearches } from '@/lib/recent-searches';
import { radius, sizes, spacing, useColors } from '@/theme';

import { ProductRow } from './product-row';
import { RecentSearches } from './recent-searches';
import { SearchHeader } from './search-header';
import { SearchSkeleton } from './search-skeleton';

type SearchProps = {
  onBack: () => void;
  /** "Add" on a result when you have no carts yet: create or join one first. */
  onNoCarts?: () => void;
  /** Tapping a result: opens its product detail. */
  onOpenProduct?: (product: ProductSearchResult) => void;
};

const RESULT_STAGGER_MS = 40;
const RESULT_STAGGER_MAX = 6;

/** Waits until typing pauses, so we don't search on every keystroke. */
const DEBOUNCE_MS = 300;

function useDebounced(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function errorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 0) return "Can't reach Titalis. Check your connection.";
  return "Couldn't search right now.";
}

/** Product search. Source: "Home · search open" and "Search results" artboards. */
export function Search({ onBack, onNoCarts, onOpenProduct }: SearchProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const recentSearches = useRecentSearches(user?.id);
  const inCartsByProduct = useProductsInCarts();
  const carts = useCarts().data ?? [];
  const actions = useCartItemActions();
  // "Add" with 2+ carts: the "Add to a cart" sheet for this product.
  const [sheetProduct, setSheetProduct] = useState<ProductSummary | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  // "Add" with one cart: added right away, with Undo.
  const [added, setAdded] = useState<{ message: string; undo?: () => void } | null>(null);
  const hideAdded = useCallback(() => setAdded(null), []);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounced(query.trim(), DEBOUNCE_MS);
  const hasQuery = query.trim().length >= MIN_QUERY_LENGTH;

  const search = useProductSearch(debouncedQuery);
  const results = search.data?.pages.flatMap((page) => page.results) ?? [];
  const total = search.data?.pages[0]?.total ?? 0;
  // Skeleton while typing pauses and while a new query loads (not for "load more"
  // or a background refresh of results already on screen).
  const loading = hasQuery && (debouncedQuery !== query.trim() || (!search.data && search.isFetching));

  const pick = (recent: string) => {
    setQuery(recent);
    recentSearches.add(recent);
  };

  const submit = () => recentSearches.add(query);

  const addProduct = (product: ProductSearchResult) => {
    // Searches that led somewhere are worth remembering.
    recentSearches.add(query);
    if (carts.length === 0) {
      onNoCarts?.();
    } else if (carts.length > 1) {
      setSheetProduct(summaryFromSearch(product));
      setSheetOpen(true);
    } else {
      const cart = carts[0];
      const before = inCartsByProduct.get(product.id)?.find((c) => c.cartId === cart.id)?.quantity;
      actions.add.mutate(
        { cartId: cart.id, productId: product.id },
        {
          onSuccess: () =>
            setAdded({
              message: `Added to ${cart.name}`,
              // Back to what it was: removed if it wasn't there, else its old quantity.
              undo: () =>
                before === undefined
                  ? actions.remove.mutate({ cartId: cart.id, productId: product.id })
                  : actions.setQuantity.mutate({ cartId: cart.id, productId: product.id, quantity: before }),
            }),
          onError: () => setAdded({ message: `Couldn’t add it to ${cart.name}. Try again.` }),
        },
      );
    }
  };

  const listHeader = !hasQuery ? (
    <RecentSearches recent={recentSearches.recent} onPick={pick} onRemove={recentSearches.remove} />
  ) : !loading && search.data && results.length > 0 ? (
    <ThemedText variant="titleSmall" color="onSurfaceVariant" style={styles.resultLabel} accessibilityRole="header">
      {total} {total === 1 ? 'product' : 'products'}
    </ThemedText>
  ) : undefined;

  const listEmpty = !hasQuery ? undefined : loading ? (
    <SearchSkeleton />
  ) : search.isError && !search.data ? (
    <View style={styles.message} accessibilityRole="alert">
      <ThemedText variant="bodyLarge" color="onSurfaceVariant" style={styles.centered}>
        {errorMessage(search.error)}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        onPress={() => search.refetch()}
        style={({ pressed }) => [styles.retry, { backgroundColor: colors.primary }, pressed && { opacity: 0.85 }]}
      >
        <ThemedText variant="labelLarge" color="onPrimary">
          Try again
        </ThemedText>
      </Pressable>
    </View>
  ) : (
    <View style={styles.message}>
      <ThemedText variant="bodyLarge" color="onSurfaceVariant" style={styles.centered}>
        No products match “{query.trim()}”
      </ThemedText>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <SearchHeader query={query} onChangeQuery={setQuery} onSubmit={submit} onBack={onBack} />

      <FlatList
        data={hasQuery && !loading ? results : []}
        keyExtractor={(product) => product.id}
        renderItem={({ item, index }) => (
          // Results rise in one after another (the first 7 staggered), as in the design.
          <FadeInUp delay={Math.min(index, RESULT_STAGGER_MAX) * RESULT_STAGGER_MS}>
            <ProductRow
              product={item}
              inCarts={inCartsByProduct.get(item.id) ?? []}
              onAdd={() => addProduct(item)}
              onOpen={onOpenProduct ? () => onOpenProduct(item) : undefined}
            />
          </FadeInUp>
        )}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={
          search.isFetchingNextPage ? <ActivityIndicator style={styles.footer} color={colors.primary} /> : undefined
        }
        onEndReached={() => {
          if (hasQuery && search.hasNextPage && !search.isFetchingNextPage) search.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        ItemSeparatorComponent={Separator}
      />

      {sheetProduct ? (
        // Stays mounted after closing, so the native sheet can animate out.
        <AddToCartSheet visible={sheetOpen} product={sheetProduct} onClose={() => setSheetOpen(false)} />
      ) : null}
      <Snackbar
        message={added?.message ?? null}
        actionLabel={added?.undo ? 'Undo' : undefined}
        onAction={added?.undo}
        onHide={hideAdded}
      />
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  resultLabel: {
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.sm,
  },
  separator: {
    height: spacing.sm,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
  message: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xxl,
  },
  centered: {
    textAlign: 'center',
  },
  retry: {
    minHeight: sizes.button,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
