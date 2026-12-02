import { router } from 'expo-router';

import { Assistant } from '@/screens/assistant';

/** `/assistant`: the voice assistant, full screen over Home. */
export default function AssistantRoute() {
  return <Assistant onClose={() => router.back()} />;
}
