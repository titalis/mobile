import type { CartBlock, ChatBlock, ChatTurn } from '@/api/types';

/**
 * How many exchanges (a user turn and the assistant's reply) are sent as `history`.
 * The backend accepts up to 20 turns; 5 exchanges keep requests short and are plenty
 * for follow-ups like answering "Casa" to "¿Cuál querés ver?".
 */
export const MAX_HISTORY_EXCHANGES = 5;
/** Backend limits: `message` 1–2000 characters, each history turn up to 4000. */
export const MAX_MESSAGE_LENGTH = 2000;
const MAX_TURN_LENGTH = 4000;

/**
 * The conversation so far plus one exchange, kept as plain text (never blocks). Only
 * called after a successful answer, so a failed request adds nothing and a retry sends
 * the same history again.
 */
export function withExchange(history: ChatTurn[], message: string, reply: string): ChatTurn[] {
  return [
    ...history,
    { role: 'user', content: message.slice(0, MAX_TURN_LENGTH) },
    { role: 'assistant', content: reply.slice(0, MAX_TURN_LENGTH) },
  ];
}

/**
 * What to send as `history`: the newest exchanges, dropping the oldest pair first, so the
 * list always starts with a user turn.
 */
export function historyToSend(history: ChatTurn[]): ChatTurn[] {
  const trimmed = [...history];
  while (trimmed.length > MAX_HISTORY_EXCHANGES * 2) trimmed.splice(0, 2);
  return trimmed;
}

/** The blocks this app version can draw, in order. Unknown types are dropped silently. */
export function knownBlocks(blocks: ChatBlock[] | undefined): CartBlock[] {
  return (blocks ?? []).filter(isCartBlock);
}

function isCartBlock(block: ChatBlock): block is CartBlock {
  return block.type === 'cart' && 'cart' in block && typeof block.cart === 'object' && block.cart !== null;
}
