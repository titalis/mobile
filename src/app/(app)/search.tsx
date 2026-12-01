import { router } from 'expo-router';

import { openProduct } from '@/lib/open-product';
import { summaryFromSearch } from '@/lib/product-summary';
import { Search } from '@/screens/search';

export default function SearchRoute() {
  return (
    <Search
      onBack={() => router.back()}
      onNoCarts={() => router.push('/add-cart')}
      onOpenProduct={(product) => openProduct(summaryFromSearch(product))}
    />
  );
}
