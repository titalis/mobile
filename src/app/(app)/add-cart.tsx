import { router } from 'expo-router';

import { AddCartMenu } from '@/screens/add-cart';

/** `/add-cart`: form sheet to create or join a cart. */
export default function AddCartRoute() {
  // Replace, so the sheets swap instead of stacking.
  return <AddCartMenu onCreate={() => router.replace('/new-cart')} onJoin={() => router.replace('/join')} />;
}
