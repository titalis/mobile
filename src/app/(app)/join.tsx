import { router, useLocalSearchParams } from 'expo-router';

import { JoinCart } from '@/screens/add-cart/join-cart';

/**
 * `/join?code=<code>`: form sheet to join a cart. Invite links
 * (`src/lib/invite.ts`) use this path so they can open it directly later.
 */
export default function JoinRoute() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  return (
    <JoinCart
      initialCode={code}
      onBack={() => router.replace('/add-cart')}
      // Close the sheet, then open the cart. Also when you were already in it,
      // so joining never looks like nothing happened.
      onJoined={(cart) => {
        router.back();
        router.push({ pathname: '/cart/[id]', params: { id: cart.id } });
      }}
    />
  );
}
