import { titaColors } from '@/components/tita-head';

/**
 * The assistant is a fixed dark green screen in light and dark mode alike, like the
 * scanner. Its accents are Tita's yellow and red. Values from the "Assistant" boards.
 */
export const assistantColors = {
  background: '#003907',
  /** The glow behind Tita: this colour at 26% at its centre (10% when it didn't catch that). */
  glow: titaColors.yellow,
  text: '#F5FFF3',
  textMuted: '#B6CDB3',
  /** Green accents that stay: the cart row's "Open" card. */
  accent: '#8CD986',
  /** Waveform bars and the thinking dots; every 5th bar is `red`. */
  yellow: titaColors.yellow,
  red: titaColors.red,
  /** The mic button while listening (Stop) and its pulsing ring. */
  listening: titaColors.yellow,
  onListening: '#4A3500',
  /** "Type instead" and the user's speech bubble. */
  surface: 'rgba(245, 255, 243, 0.12)',
  surfaceBorder: 'rgba(245, 255, 243, 0.22)',
  /** The mic button when it isn't listening. */
  cream: '#F5FFF3',
  onCream: '#003907',
  /** The assistant's avatar in answers: a translucent green circle with a green sparkle. */
  avatar: 'rgba(140, 217, 134, 0.2)',
  onAvatar: '#8CD986',
  /** Tita's body: a radial gradient, light at the centre. */
  titaLight: '#FFF1B8',
  titaMid: titaColors.yellow,
  titaDark: '#EFA92A',
  titaRing: 'rgba(255, 233, 168, 0.4)',
  blobCream: '#FFF8E1',
  blobRed: titaColors.red,
  blobOrange: '#E0901F',
  leaf: titaColors.leaf,
  /** Tita's eyes, mouth and eyebrows. */
  face: '#0F2A12',
} as const;
