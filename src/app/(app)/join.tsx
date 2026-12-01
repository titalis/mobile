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
      // The joined cart shows up on Home.
      onJoined={() => router.back()}
    />
  );
}
