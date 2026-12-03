/**
 * The assistant is a fixed dark green screen in light and dark mode alike, like the
 * scanner. Values from the "Assistant" boards.
 */
export const assistantColors = {
  background: '#003907',
  /** The glow behind the orb, at its centre. */
  glow: 'rgba(140, 217, 134, 0.32)',
  glowDim: 'rgba(140, 217, 134, 0.12)',
  text: '#F5FFF3',
  textMuted: '#B6CDB3',
  accent: '#8CD986',
  amber: '#FFB781',
  onAmber: '#2B1700',
  /** "Type instead" and the user's speech bubble. */
  surface: 'rgba(245, 255, 243, 0.12)',
  surfaceBorder: 'rgba(245, 255, 243, 0.22)',
  /** The mic button when it isn't listening. */
  cream: '#F5FFF3',
  onCream: '#003907',
  /** The assistant's avatar in answers: a translucent green circle with a green sparkle. */
  avatar: 'rgba(140, 217, 134, 0.2)',
  onAvatar: '#8CD986',
  /** The orb. */
  orbLight: '#BAF1B3',
  orbMid: '#70BD6C',
  orbDark: '#1C6D23',
  orbRing: 'rgba(245, 255, 243, 0.3)',
  blobMint: '#EBFFE7',
  blobAmber: '#FFB781',
  blobDeep: '#005310',
} as const;
