import { router } from 'expo-router';

import { Search } from '@/screens/search';

export default function SearchRoute() {
  // TODO: onAddProduct opens the "add to a cart" sheet once it's built.
  return <Search onBack={() => router.back()} />;
}
