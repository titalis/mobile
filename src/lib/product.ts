import { cartColorOrder, cartColors, type CartColorSet } from '@/theme';

/**
 * The most specific category of a path like "Almacén > Infusiones > Yerba"
 * ("Yerba"), or null. The backend joins Coto's category levels with " > ".
 */
export function leafCategory(categoryPath: string | null): string | null {
  const leaf = categoryPath?.split('>').at(-1)?.trim();
  return leaf ? leaf : null;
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
