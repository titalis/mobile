import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';

import { cartKeys } from '@/api/carts';
import { openProduct } from '@/lib/open-product';
import { summaryFromCartItem } from '@/lib/product-summary';
import { Assistant } from '@/screens/assistant';

/** `/assistant`: the voice assistant, full screen over Home. */
export default function AssistantRoute() {
  const queryClient = useQueryClient();
  return (
    <Assistant
      onClose={() => router.back()}
      onOpenCart={(cart) => {
        // The block is exactly what GET /carts/:id returns, so the cart screen opens with it
        // already loaded (and refreshes it in the background).
        queryClient.setQueryData(cartKeys.detail(cart.id), cart);
        router.push({ pathname: '/cart/[id]', params: { id: cart.id } });
      }}
      onOpenProduct={(cart, item) => {
        // The product screen starts on this cart, and reads its quantity from the cache.
        queryClient.setQueryData(cartKeys.detail(cart.id), cart);
        openProduct(summaryFromCartItem(item), cart.id);
      }}
    />
  );
}
