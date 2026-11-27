import { queryOptions, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth, type AuthedRequest } from '@/auth/auth-provider';
import { sortByCreation } from '@/lib/cart';

import type { CartDetail, CartItemUnit, CartListResponse } from './types';

/** Query keys for carts. Invalidate `cartKeys.all` to refresh everything cart-related. */
export const cartKeys = {
  all: ['carts'] as const,
  list: () => [...cartKeys.all, 'list'] as const,
  detail: (cartId: string) => [...cartKeys.all, 'detail', cartId] as const,
};

/** One cart's detail query. Shared by the hooks below and by `queryClient.fetchQuery`. */
export function cartDetailQuery(request: AuthedRequest, cartId: string) {
  return queryOptions({
    queryKey: cartKeys.detail(cartId),
    queryFn: () => request<CartDetail>(`/carts/${cartId}`),
  });
}

/**
 * The carts the user belongs to (`GET /carts`), oldest first so new carts go
 * to the end. (The backend sends them most recently changed first.)
 */
export function useCarts() {
  const { authedRequest } = useAuth();
  return useQuery({
    queryKey: cartKeys.list(),
    queryFn: () => authedRequest<CartListResponse>('/carts'),
    select: (data) => sortByCreation(data.carts),
  });
}

/** One cart with items, members and per-store totals (`GET /carts/:id`). */
export function useCart(cartId: string) {
  const { authedRequest } = useAuth();
  return useQuery(cartDetailQuery(authedRequest, cartId));
}

/**
 * Several carts' details at once, keyed by cart id. Missing entries are still
 * loading or failed. Shares its cache with `useCart`, so opening a cart from
 * Home is instant.
 */
export function useCartDetails(cartIds: string[]) {
  const { authedRequest } = useAuth();
  return useQueries({
    queries: cartIds.map((cartId) => cartDetailQuery(authedRequest, cartId)),
    combine: (results) => {
      const byId: Record<string, CartDetail> = {};
      for (const result of results) {
        if (result.data) byId[result.data.id] = result.data;
      }
      return { byId, isFetching: results.some((r) => r.isFetching) };
    },
  });
}

/** Creates a cart (`POST /carts`). The creator becomes its owner. */
export function useCreateCart() {
  const { authedRequest } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      authedRequest<CartDetail>('/carts', { method: 'POST', body: { name: name.trim() } }),
    onSuccess: (cart) => {
      queryClient.setQueryData(cartKeys.detail(cart.id), cart);
      return queryClient.invalidateQueries({ queryKey: cartKeys.list() });
    },
  });
}

/**
 * Changes to a cart's items. Every call answers with the whole cart, which
 * replaces the cached detail; the list is refreshed for its item counts.
 */
export function useCartItemActions() {
  const { authedRequest } = useAuth();
  const queryClient = useQueryClient();

  const onSuccess = (cart: CartDetail) => {
    queryClient.setQueryData(cartKeys.detail(cart.id), cart);
    return queryClient.invalidateQueries({ queryKey: cartKeys.list(), exact: true });
  };

  /** Adds a product, or adds to its quantity if it's already there (`POST /carts/:id/items`). */
  const add = useMutation({
    mutationFn: ({ cartId, productId, quantity }: { cartId: string; productId: string; quantity?: number }) =>
      authedRequest<CartDetail>(`/carts/${cartId}/items`, { method: 'POST', body: { productId, quantity } }),
    onSuccess,
  });

  /** Sets an item's exact quantity; 0 removes it (`PATCH /carts/:id/items/:productId`). */
  const setQuantity = useMutation({
    mutationFn: ({ cartId, productId, quantity }: { cartId: string; productId: string; quantity: number }) =>
      authedRequest<CartDetail>(`/carts/${cartId}/items/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        body: { quantity },
      }),
    onSuccess,
  });

  /** Removes an item (`DELETE /carts/:id/items/:productId`). */
  const remove = useMutation({
    mutationFn: ({ cartId, productId }: { cartId: string; productId: string }) =>
      authedRequest<CartDetail>(`/carts/${cartId}/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
    onSuccess,
  });

  return { add, setQuantity, remove };
}

/** A cart that already holds a product, and how much of it. */
export type ProductInCart = { cartId: string; cartName: string; quantity: number; unit: CartItemUnit };

/**
 * For every product in any of the user's carts, the carts that hold it.
 * Built from the cart details Home already loads, so it's usually instant.
 */
export function useProductsInCarts(): Map<string, ProductInCart[]> {
  const carts = useCarts();
  const details = useCartDetails(carts.data?.map((cart) => cart.id) ?? []);

  const byProduct = new Map<string, ProductInCart[]>();
  for (const cart of carts.data ?? []) {
    for (const item of details.byId[cart.id]?.items ?? []) {
      const list = byProduct.get(item.productId) ?? [];
      list.push({ cartId: cart.id, cartName: cart.name, quantity: item.quantity, unit: item.unit });
      byProduct.set(item.productId, list);
    }
  }
  return byProduct;
}
