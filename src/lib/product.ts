import { cartColorOrder, cartColors, type CartColorSet } from '@/theme';

/**
 * The most specific category of a path like "Almacén > Infusiones > Yerba"
 * ("Yerba"), or null. The backend joins Coto's category levels with " > ".
 */
export function leafCategory(categoryPath: string | null): string | null {
  const leaf = categoryPath?.split('>').at(-1)?.trim();
  return leaf ? leaf : null;
}

/**
 * Pastel for a product photo slot when there's no photo, by category, so all
 * products of a category share a color (App patterns: "pastel slot by category").
 */
export function categoryColorFor(categoryPath: string | null): CartColorSet {
  const category = leafCategory(categoryPath)?.toLowerCase() ?? '';
  let hash = 0;
  for (let i = 0; i < category.length; i++) hash = (hash * 31 + category.charCodeAt(i)) | 0;
  return cartColors[cartColorOrder[Math.abs(hash) % cartColorOrder.length]];
}
