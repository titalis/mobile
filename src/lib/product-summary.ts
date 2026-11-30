import type { CartItem, ProductLookup, ProductSearchResult } from '@/api/types';

/** One store's price, as every product list has it. */
export type SummaryOffer = {
  provider: string;
  providerSlug: string;
  /** Per unit, or per kg for weighable products. */
  price: number;
  currency: string;
};

/**
 * What the product detail screen shows: only the fields that search results,
 * cart items and barcode lookups all have, so opening it needs no request.
 */
export type ProductSummary = {
  id: string;
  name: string;
  brand: string | null;
  image: string | null;
  weighable: boolean;
  ean: string | null;
  plu: string | null;
  offers: SummaryOffer[];
};

function offersOf(offers: SummaryOffer[]): SummaryOffer[] {
  return offers.map(({ provider, providerSlug, price, currency }) => ({ provider, providerSlug, price, currency }));
}

export function summaryFromSearch(product: ProductSearchResult): ProductSummary {
  const { id, name, brand, image, weighable, ean, plu } = product;
  return { id, name, brand, image, weighable, ean, plu, offers: offersOf(product.offers) };
}

export function summaryFromLookup(product: ProductLookup): ProductSummary {
  const { id, name, brand, image, weighable, ean, plu } = product;
  return { id, name, brand, image, weighable, ean, plu, offers: offersOf(product.offers) };
}

export function summaryFromCartItem(item: CartItem): ProductSummary {
  const { name, brand, weighable, ean, plu } = item;
  return { id: item.productId, name, brand, image: item.imageUrl, weighable, ean, plu, offers: offersOf(item.offers) };
}

/**
 * Products handed to the product detail screen, by id. Route params can only
 * hold text, so the list that opens the screen leaves the product here first.
 * Lost on a JS reload; the screen then says the product isn't available.
 */
const summaries = new Map<string, ProductSummary>();

export function rememberProduct(summary: ProductSummary) {
  summaries.set(summary.id, summary);
}

export function rememberedProduct(id: string): ProductSummary | undefined {
  return summaries.get(id);
}
