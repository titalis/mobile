import { router } from 'expo-router';

import { openProduct } from '@/lib/open-product';
import { summaryFromSearch } from '@/lib/product-summary';
import { Search } from '@/screens/search';

export default function SearchRoute() {
  // TODO: onAddProduct opens the "add to a cart" sheet once it's built.
  return <Search onBack={() => router.back()} onOpenProduct={(product) => openProduct(summaryFromSearch(product))} />;
}
