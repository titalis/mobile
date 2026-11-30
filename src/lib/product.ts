import type { ProductOffer } from '@/api/types';
import { formatPrice } from '@/lib/format';
import { cartColorOrder, cartColors, type CartColorSet } from '@/theme';

/**
 * The most specific category of a path like "Almacén > Infusiones > Yerba"
 * ("Yerba"), or null. The backend joins Coto's category levels with " > ".
 */
export function leafCategory(categoryPath: string | null): string | null {
  const leaf = categoryPath?.split('>').at(-1)?.trim();
  return leaf ? leaf : null;
}

/** The store selling it cheapest, or null if no store does. */
export function cheapestOffer<T extends Pick<ProductOffer, 'price'>>(offers: T[]): T | null {
  return offers.reduce<T | null>((min, offer) => (min === null || offer.price < min.price ? offer : min), null);
}

/**
 * A product's price for a list row: "$ 1.890", "$ 2.600 / kg", or the
 * cheapest of several stores with its name, "$ 1.790 at Coto".
 * "No price yet" when no store sells it.
 */
export function offerPriceLabel(offers: ProductOffer[], weighable: boolean): string {
  const cheapest = cheapestOffer(offers);
  if (!cheapest) return 'No price yet';
  const price = `${formatPrice(cheapest.price, cheapest.currency)}${weighable ? ' / kg' : ''}`;
  return offers.length > 1 ? `${price} at ${cheapest.provider}` : price;
}

/** One of the four pastels, always the same for the same text. */
export function pastelFor(key: string): CartColorSet {
  const text = key.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return cartColors[cartColorOrder[Math.abs(hash) % cartColorOrder.length]];
}

/**
 * Pastel for a product photo slot when there's no photo, by category, so all
 * products of a category share a color (App patterns: "pastel slot by category").
 */
export function categoryColorFor(categoryPath: string | null): CartColorSet {
  return pastelFor(leafCategory(categoryPath) ?? '');
}
