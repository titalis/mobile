import { router, useLocalSearchParams } from 'expo-router';

import { openProduct } from '@/lib/open-product';
import { summaryFromSearch } from '@/lib/product-summary';
import { Search } from '@/screens/search';

/** `/search`, or `/search?cartId=…` from a cart's "Add an item": then "Add" adds to that cart. */
export default function SearchRoute() {
  const { cartId } = useLocalSearchParams<{ cartId?: string }>();
  return (
    <Search
      cartId={cartId}
      onBack={() => router.back()}
      onNoCarts={() => router.push('/add-cart')}
      // From a cart, the product screen starts on that cart.
      onOpenProduct={(product) => openProduct(summaryFromSearch(product), cartId)}
    />
  );
}
