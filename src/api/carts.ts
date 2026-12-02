import { queryOptions, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth, type AuthedRequest } from '@/auth/auth-provider';
import { withFavorite } from '@/lib/cart';

import type { CartDetail, CartInvite, CartItemUnit, CartListResponse } from './types';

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
 * The carts the user belongs to (`GET /carts`), in Home order as the backend
 * sends them: the favorite first, then the rest oldest first.
 */
export function useCarts() {
  const { authedRequest } = useAuth();
  return useQuery({
    queryKey: cartKeys.list(),
    queryFn: () => authedRequest<CartListResponse>('/carts'),
    select: (data) => data.carts,
  });
}

/** One cart with items, members and per-store totals (`GET /carts/:id`). */
export function useCart(cartId: string) {
  const { authedRequest } = useAuth();
  return useQuery(cartDetailQuery(authedRequest, cartId));
}

/**
 * Several carts' details at once, keyed by cart id. Missing entries are still
 * loading or failed. Shares its cache with `useCart`.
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

/**
 * Makes a cart the user's favorite, replacing any other, or removes it
 * (`PUT` / `DELETE /carts/:id/favorite`). Home and the cart update right away;
 * if the call fails they go back to how they were.
 */
export function useFavoriteCart() {
  const { authedRequest } = useAuth();
  const queryClient = useQueryClient();
  const detailKeys = [...cartKeys.all, 'detail'];

  return useMutation({
    mutationFn: ({ cartId, favorite }: { cartId: string; favorite: boolean }) =>
      authedRequest<void>(`/carts/${cartId}/favorite`, { method: favorite ? 'PUT' : 'DELETE' }),
    onMutate: async ({ cartId, favorite }) => {
      // So a refetch already on its way can't overwrite the optimistic state.
      await queryClient.cancelQueries({ queryKey: cartKeys.all });
      const list = queryClient.getQueryData<CartListResponse>(cartKeys.list());
      const details = queryClient.getQueriesData<CartDetail>({ queryKey: detailKeys });

      if (list) queryClient.setQueryData(cartKeys.list(), { carts: withFavorite(list.carts, cartId, favorite) });
      for (const [key, detail] of details) {
        if (!detail) continue;
        const isFavorite = detail.id === cartId ? favorite : favorite ? false : detail.isFavorite;
        if (isFavorite !== detail.isFavorite) queryClient.setQueryData(key, { ...detail, isFavorite });
      }
      return { list, details };
    },
    onError: (_error, _variables, saved) => {
      if (!saved) return;
      if (saved.list) queryClient.setQueryData(cartKeys.list(), saved.list);
      for (const [key, detail] of saved.details) queryClient.setQueryData(key, detail);
    },
    onSettled: (_data, _error, { cartId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: cartKeys.list(), exact: true }),
        queryClient.invalidateQueries({ queryKey: cartKeys.detail(cartId), exact: true }),
      ]),
  });
}

/**
 * Removes an item right away (`DELETE /carts/:id/items/:productId`): the cart drops it before the
 * backend answers, and gets it back if the call fails. Used by swipe to delete.
 */
export function useRemoveCartItem() {
  const { authedRequest } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cartId, productId }: { cartId: string; productId: string }) =>
      authedRequest<CartDetail>(`/carts/${cartId}/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
    onMutate: async ({ cartId, productId }) => {
      // So a refetch already on its way can't bring the item back.
      await queryClient.cancelQueries({ queryKey: cartKeys.detail(cartId), exact: true });
      const before = queryClient.getQueryData<CartDetail>(cartKeys.detail(cartId));
      if (before) {
        const items = before.items.filter((item) => item.productId !== productId);
        queryClient.setQueryData<CartDetail>(cartKeys.detail(cartId), {
          ...before,
          items,
          itemCount: items.length,
        });
      }
      return { before };
    },
    onError: (_error, { cartId }, saved) => {
      if (saved?.before) queryClient.setQueryData(cartKeys.detail(cartId), saved.before);
    },
    onSuccess: (cart) => {
      // The backend's answer has the new totals.
      queryClient.setQueryData(cartKeys.detail(cart.id), cart);
      return queryClient.invalidateQueries({ queryKey: cartKeys.list(), exact: true });
    },
  });
}

/**
 * Creates an invite to a cart (`POST /carts/:id/invites`). Any member can.
 * The backend only keeps the code's hash, so each share creates a new one.
 */
export function useCreateInvite() {
  const { authedRequest } = useAuth();
  return useMutation({
    mutationFn: (cartId: string) => authedRequest<CartInvite>(`/carts/${cartId}/invites`, { method: 'POST' }),
  });
}

/**
 * Joins a cart with an invite code (`POST /carts/join`). Joining a cart you're
 * already in returns it too. An invalid, expired or revoked code is a 404.
 */
export function useJoinCart() {
  const { authedRequest } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => authedRequest<CartDetail>('/carts/join', { method: 'POST', body: { code } }),
    onSuccess: (cart) => {
      queryClient.setQueryData(cartKeys.detail(cart.id), cart);
      return queryClient.invalidateQueries({ queryKey: cartKeys.list() });
    },
  });
}

/**
 * Deletes a cart for everyone in it (`DELETE /carts/:id`). Owner only.
 * On success the cart leaves the cache right away, so Home never shows it
 * and its screen doesn't refetch a 404 on the way out.
 */
export function useDeleteCart() {
  const { authedRequest } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cartId: string) => authedRequest<void>(`/carts/${cartId}`, { method: 'DELETE' }),
    onSuccess: (_data, cartId) => {
      queryClient.setQueryData<CartListResponse>(cartKeys.list(), (list) =>
        list ? { carts: list.carts.filter((cart) => cart.id !== cartId) } : list,
      );
      queryClient.removeQueries({ queryKey: cartKeys.detail(cartId), exact: true });
      // Its favorite and Home order may have changed.
      return queryClient.invalidateQueries({ queryKey: cartKeys.list(), exact: true });
    },
  });
}

/** A cart that already holds a product, and how much of it. */
export type ProductInCart = { cartId: string; cartName: string; quantity: number; unit: CartItemUnit };

/**
 * For every product in any of the user's carts, the carts that hold it.
 * Built from each cart's detail. Home no longer loads those, so the first
 * search fetches them; carts you've opened are already cached.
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
