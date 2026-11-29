import { router, useLocalSearchParams } from 'expo-router';

import { CartDetail } from '@/screens/cart-detail';

/** `/cart/<id>`: one cart. */
export default function CartRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <CartDetail
      cartId={id}
      onBack={() => router.back()}
      onScan={() => router.push({ pathname: '/scanner', params: { cartId: id } })}
    />
  );
}
