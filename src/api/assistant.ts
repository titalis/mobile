import { useMutation } from '@tanstack/react-query';

import { useAuth } from '@/auth/auth-provider';

import type { ChatResponse, ChatTurn } from './types';

/**
 * Asks the backend's shopping assistant (`POST /chat`). `history` holds the earlier turns of
 * this conversation; the server adds `message` as the last user turn. Replies can take
 * several seconds (the model may search the catalog first).
 */
export function useChat() {
  const { authedRequest } = useAuth();
  return useMutation({
    mutationFn: ({ message, history }: { message: string; history: ChatTurn[] }) =>
      authedRequest<ChatResponse>('/chat', { method: 'POST', body: { message, history } }),
  });
}
