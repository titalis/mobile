import { router, useLocalSearchParams } from 'expo-router';

import { ProductDetail } from '@/screens/product-detail';

/** `/product/<id>`, or `/product/<id>?cartId=…` when opened from a cart. The list leaves the product in `rememberProduct` first. */
export default function ProductRoute() {
  const { id, cartId } = useLocalSearchParams<{ id: string; cartId?: string }>();
  return <ProductDetail productId={id} cartId={cartId} onBack={() => router.back()} />;
}
