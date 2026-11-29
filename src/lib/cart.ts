import type { CartDetail, CartItem, CartMember, CartOffer, CartStoreTotal, CartSummary } from '@/api/types';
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
function sortByCreation<T extends Pick<CartSummary, 'id' | 'createdAt'>>(carts: T[]): T[] {
  return [...carts].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

/**
 * The list after `cartId` becomes the favorite (or stops being it), in the
 * order `GET /carts` will return: the favorite first, then the rest oldest
 * first. Used to update Home before the backend answers.
 */
export function withFavorite<T extends Pick<CartSummary, 'id' | 'createdAt' | 'isFavorite'>>(
  carts: T[],
  cartId: string,
  favorite: boolean,
): T[] {
  const updated = carts.map((cart) => ({
    ...cart,
    isFavorite: cart.id === cartId ? favorite : favorite ? false : cart.isFavorite,
  }));
  const sorted = sortByCreation(updated);
  return [...sorted.filter((cart) => cart.isFavorite), ...sorted.filter((cart) => !cart.isFavorite)];
}

/**
 * Each cart's pastel, by creation order, not by position on Home: a cart keeps
 * its color when it becomes the favorite and moves to the "Up next" card.
 * The second-oldest cart is Peach, then Butter, Sky, Mint in turn, as on the
 * App patterns board. The oldest is Mint: before favorites it was always the
 * green "Up next" card, so it never showed a pastel.
 */
export function cartColorsById(carts: Pick<CartSummary, 'id' | 'createdAt'>[]): Record<string, CartColorSet> {
  const colors: Record<string, CartColorSet> = {};
  sortByCreation(carts).forEach((cart, index) => {
    // index 1 → Peach, 2 → Butter, 3 → Sky, 4 → Mint, 5 → Peach…
    colors[cart.id] = cartColors[cartColorOrder[(index + cartColorOrder.length - 1) % cartColorOrder.length]];
  });
  return colors;
}

/** "Sofi" from "Sofía Pérez"; null when there's no name. */
function firstName(name: string | null): string | null {
  return name?.trim().split(/\s+/)[0] || null;
}

/** "Just you", "You and Sofi", "You, Sofi and Juan", "You, Sofi and 3 more". */
export function membersLabel(members: CartMember[], myUserId: string | undefined): string {
  const others = members.filter((m) => m.userId !== myUserId).map((m) => firstName(m.name) ?? 'a member');
  if (others.length === 0) return 'Just you';
  if (others.length === 1) return `You and ${others[0]}`;
  if (others.length === 2) return `You, ${others[0]} and ${others[1]}`;
  return `You, ${others[0]} and ${others.length - 1} more`;
}

/** "Added by you", "Added by Sofi", or "Added by a former member" when their account is gone. */
export function addedByLabel(item: Pick<CartItem, 'addedBy'>, myUserId: string | undefined): string {
  if (!item.addedBy) return 'Added by a former member';
  if (item.addedBy.userId === myUserId) return 'Added by you';
  return `Added by ${firstName(item.addedBy.name) ?? 'a member'}`;
}

/**
 * An item's price at the store the cart's estimated total uses, so every row
 * adds up to the total in the header. Null when that store doesn't sell it.
 */
export function offerAt(item: Pick<CartItem, 'offers'>, store: CartStoreTotal | null): CartOffer | null {
  if (!store) return null;
  return item.offers.find((offer) => offer.providerSlug === store.providerSlug) ?? null;
}
