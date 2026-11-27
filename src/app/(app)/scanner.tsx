import { router, useLocalSearchParams } from 'expo-router';

import { Scanner } from '@/screens/scanner';

/** `/scanner`, or `/scanner?cartId=…` to scan into a specific cart. */
export default function ScannerRoute() {
  const { cartId } = useLocalSearchParams<{ cartId?: string }>();
  return (
    <Scanner
      initialCartId={cartId}
      onClose={() => router.back()}
      onSearchInstead={() => router.replace('/search')}
    />
  );
}
