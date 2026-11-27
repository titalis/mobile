import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/auth/auth-provider';
import { sortByCreation } from '@/lib/cart';

import type { CartDetail, CartItemUnit, CartListResponse } from './types';

/** Query keys for carts. Invalidate `cartKeys.all` to refresh everything cart-related. */
export const cartKeys = {
  all: ['carts'] as const,
  list: () => [...cartKeys.all, 'list'] as const,
  detail: (cartId: string) => [...cartKeys.all, 'detail', cartId] as const,
};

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
  return useQuery({
    queryKey: cartKeys.detail(cartId),
    queryFn: () => authedRequest<CartDetail>(`/carts/${cartId}`),
  });
}

/**
 * Several carts' details at once, keyed by cart id. Missing entries are still
 * loading or failed. Shares its cache with `useCart`, so opening a cart from
 * Home is instant.
 */
export function useCartDetails(cartIds: string[]) {
  const { authedRequest } = useAuth();
  return useQueries({
    queries: cartIds.map((cartId) => ({
      queryKey: cartKeys.detail(cartId),
      queryFn: () => authedRequest<CartDetail>(`/carts/${cartId}`),
    })),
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
