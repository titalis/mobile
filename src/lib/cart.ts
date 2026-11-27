import type { CartDetail, CartStoreTotal, CartSummary } from '@/api/types';
import { cartColorOrder, cartColors, type CartColorSet } from '@/theme';

/**
 * The store total to show as a cart's "Estimated total".
 * Prefers the store that sells the most items (a store missing items looks
 * cheaper than it is), then the cheapest. Null if no store sells anything in it.
 */
export function estimatedTotal(cart: Pick<CartDetail, 'totals'>): CartStoreTotal | null {
  if (cart.totals.length === 0) return null;
  return [...cart.totals].sort((a, b) => a.itemsMissing - b.itemsMissing || a.total - b.total)[0];
}

/** "M" for "María", "?" when there's no name. */
export function initialOf(name: string | null | undefined): string {
  const letter = name?.trim().charAt(0);
  return letter ? letter.toUpperCase() : '?';
}

/** Oldest first, so a new cart goes to the end of the list. */
export function sortByCreation<T extends Pick<CartSummary, 'id' | 'createdAt'>>(carts: T[]): T[] {
  return [...carts].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

/**
 * Each cart's pastel, by creation order. The first cart is the dark green
 * "Up next" card on Home, so the carts after it take Peach, Butter, Sky, Mint
 * in turn, as on the App patterns board. Neighbouring carts never share a color.
 */
export function cartColorsById(carts: Pick<CartSummary, 'id' | 'createdAt'>[]): Record<string, CartColorSet> {
  const colors: Record<string, CartColorSet> = {};
  sortByCreation(carts).forEach((cart, index) => {
    // index 1 → Peach, 2 → Butter, 3 → Sky, 4 → Mint, 5 → Peach…
    colors[cart.id] = cartColors[cartColorOrder[(index + cartColorOrder.length - 1) % cartColorOrder.length]];
  });
  return colors;
}
