import { router } from 'expo-router';

import { rememberProduct, type ProductSummary } from './product-summary';

/** Opens the product detail screen. Pass `cartId` when opening it from a cart, so its bottom bar acts on that cart. */
export function openProduct(summary: ProductSummary, cartId?: string) {
  rememberProduct(summary);
  router.push({ pathname: '/product/[id]', params: cartId ? { id: summary.id, cartId } : { id: summary.id } });
}
