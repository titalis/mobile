import type { CartDetail, CartEstimate, CartItem, CartMember, CartOffer, CartStoreTotal, CartSummary } from '@/api/types';
import { formatItemCount, formatPrice } from '@/lib/format';
import { cartColorOrder, cartColors, type CartColorSet } from '@/theme';

/**
 * The store whose prices the cart screen's rows show. Prefers the store that
 * sells the most items, then the cheapest. Null if no store sells anything in
 * the cart. Not the "Estimated total": that's `cart.estimate`, from the backend.
 */
export function preferredStore(cart: Pick<CartDetail, 'totals'>): CartStoreTotal | null {
  if (cart.totals.length === 0) return null;
  return [...cart.totals].sort((a, b) => a.itemsMissing - b.itemsMissing || a.total - b.total)[0];
}

/** "$ 48.300"; "$ 0" for an empty cart; "—" when none of its items has a price. */
export function estimateLabel(cart: { itemCount: number; estimate: CartEstimate | null }): string {
  if (cart.estimate) return formatPrice(cart.estimate.total, cart.estimate.currency);
  return cart.itemCount === 0 ? formatPrice(0) : '—';
}

/**
 * "+1 item without price", shown next to a total that leaves items out. Null
 * when every item is priced, or when none is (the total is "—" then).
 */
export function unpricedLabel(estimate: CartEstimate | null): string | null {
  const count = estimate?.itemsUnpriced ?? 0;
  if (count === 0) return null;
  return `+${count} ${count === 1 ? 'item' : 'items'} without price`;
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
 * its color when it becomes the favorite and moves to the "Main cart" card.
 * The second-oldest cart is Peach, then Butter, Sky, Mint in turn, as on the
 * App patterns board. The oldest is Mint: before favorites it was always the
 * green "Main cart" card, so it never showed a pastel.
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

/**
 * The delete confirmation's text (board "Cart · delete confirmation"): "The cart and
 * its 14 items will be removed for everyone in it, including Sofi. This can't be
 * undone." Others are listed by first name ("Sofi and Juan", "Sofi, Juan and Ana").
 * With no one else in the cart there's no one to name, so the "including" part is left out.
 */
export function deleteCartMessage(
  cart: { itemCount: number; members: Pick<CartMember, 'userId' | 'name'>[] },
  myUserId: string | undefined,
): string {
  const others = cart.members.filter((m) => m.userId !== myUserId).map((m) => firstName(m.name) ?? 'a member');
  const names =
    others.length <= 1 ? (others[0] ?? '') : `${others.slice(0, -1).join(', ')} and ${others[others.length - 1]}`;
  const including = names ? `, including ${names}` : '';
  return `The cart and its ${formatItemCount(cart.itemCount)} will be removed for everyone in it${including}. This can't be undone.`;
}

/** "Just you", "You and Sofi", "You, Sofi and Juan", "You, Sofi and 3 more". */
export function membersLabel(members: Pick<CartMember, 'userId' | 'name'>[], myUserId: string | undefined): string {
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
