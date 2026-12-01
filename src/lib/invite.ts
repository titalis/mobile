/**
 * Invite links: `https://app.titalis.com/join?code=<code>`.
 *
 * Nothing serves app.titalis.com yet, so tapping a link doesn't open the app.
 * People paste the link (or just the code) into the "Join a cart" sheet,
 * which reads the code back out with `codeFromInvite`. The path matches the
 * app's `/join` route, so App Links can open it later without app changes
 * beyond the native config.
 */
export const INVITE_URL = 'https://app.titalis.com/join';

export function inviteLink(code: string) {
  return `${INVITE_URL}?code=${encodeURIComponent(code)}`;
}

/**
 * The invite code in what the user pasted: the `code` query parameter of a
 * link, or the text itself. Codes are case-sensitive (base64url), so the text
 * is only trimmed. Returns "" when there's nothing to send.
 */
export function codeFromInvite(text: string) {
  const trimmed = text.trim();
  const match = /[?&]code=([^&#\s]*)/.exec(trimmed);
  if (!match) return trimmed.replace(/\s+/g, '');
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

/** The text shared from the cart's "Share cart" button. */
export function inviteMessage(cartName: string, code: string) {
  return (
    `Join my cart "${cartName}" on Titalis: ${inviteLink(code)}\n\n` +
    'Open Titalis, tap "Add cart", then "Join a cart", and paste this link. It expires in 7 days.'
  );
}
