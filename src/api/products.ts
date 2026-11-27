import { useInfiniteQuery } from '@tanstack/react-query';

import { useAuth, type AuthedRequest } from '@/auth/auth-provider';

import type { ProductLookup, ProductSearchResponse } from './types';

/** Query keys for products. */
export const productKeys = {
  all: ['products'] as const,
  search: (query: string) => [...productKeys.all, 'search', query] as const,
  barcode: (barcode: string) => [...productKeys.all, 'barcode', barcode] as const,
};

/** Text search (`GET /products/search`). `query` needs at least 2 characters. */
export function searchProducts(
  request: AuthedRequest,
  query: string,
  { limit = 20, offset = 0 }: { limit?: number; offset?: number } = {},
) {
  const params = new URLSearchParams({ q: query.trim(), limit: String(limit), offset: String(offset) });
  return request<ProductSearchResponse>(`/products/search?${params}`);
}

/** Exact barcode lookup: EAN, UPC-A or PLU (`GET /products/:barcode`). 404 if unknown. */
export function lookupProductByBarcode(request: AuthedRequest, barcode: string) {
  return request<ProductLookup>(`/products/${encodeURIComponent(barcode)}`);
}

const PAGE_SIZE = 20;

/**
 * Paginated product search. Disabled until the query has 2 characters (the
 * backend minimum). A new query starts empty, so the screen shows its loading
 * skeleton; queries searched before come back instantly from the cache.
 */
export function useProductSearch(query: string) {
  const { authedRequest } = useAuth();
  const q = query.trim();
  return useInfiniteQuery({
    queryKey: productKeys.search(q),
    queryFn: ({ pageParam }) => searchProducts(authedRequest, q, { limit: PAGE_SIZE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last) => {
      const next = last.offset + last.results.length;
      return last.results.length > 0 && next < last.total ? next : undefined;
    },
    enabled: q.length >= 2,
    // Catalog prices change once a day; no need to refetch searches often.
    staleTime: 5 * 60_000,
  });
}
