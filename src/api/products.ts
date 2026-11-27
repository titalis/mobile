import type { AuthedRequest } from '@/auth/auth-provider';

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
