import { useMutation } from '@tanstack/react-query';

import { useAuth } from '@/auth/auth-provider';
import { config } from '@/config';
import { knownBlocks } from '@/lib/chat-history';

import type { CartBlock, ChatResponse, ChatTurn, ChatV2Response } from './types';

/** One answer, whichever endpoint gave it: the text and the blocks this app can draw. */
export type AssistantAnswer = { reply: string; blocks: CartBlock[] };

/**
 * Asks the backend's shopping assistant. `history` holds the earlier turns of this
 * conversation (the server keeps nothing); the server adds `message` as the last user turn.
 * Replies can take several seconds, since the model may call tools first.
 *
 * `config.assistantChat` picks the endpoint: `POST /chat/v2` (text and blocks) by default,
 * or the legacy `POST /chat` (text only).
 */
export function useChat() {
  const { authedRequest } = useAuth();
  return useMutation({
    mutationFn: async ({ message, history }: { message: string; history: ChatTurn[] }): Promise<AssistantAnswer> => {
      const body = { message, history };
      if (config.assistantChat === 'v1') {
        const { reply } = await authedRequest<ChatResponse>('/chat', { method: 'POST', body });
        return { reply, blocks: [] };
      }
      const { reply, blocks } = await authedRequest<ChatV2Response>('/chat/v2', { method: 'POST', body });
      return { reply, blocks: knownBlocks(blocks) };
    },
  });
}
