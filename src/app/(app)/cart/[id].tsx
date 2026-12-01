import { router, useLocalSearchParams } from 'expo-router';

import { openProduct } from '@/lib/open-product';
import { summaryFromCartItem } from '@/lib/product-summary';
import { CartDetail } from '@/screens/cart-detail';

/** `/cart/<id>`: one cart. */
export default function CartRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <CartDetail
      cartId={id}
      onBack={() => router.back()}
      onScan={() => router.push({ pathname: '/scanner', params: { cartId: id } })}
      onOpenProduct={(item) => openProduct(summaryFromCartItem(item), id)}
      // Back to Home, whichever way the cart was opened (Home, or after joining it).
      onDeleted={() => router.dismissTo('/')}
      onAddItem={() => router.push({ pathname: '/search', params: { cartId: id } })}
    />
  );
}
