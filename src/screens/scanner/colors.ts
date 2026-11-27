/**
 * The scanner sits on a live camera feed, so its chrome is dark in light and
 * dark mode alike. Values from the "Scanner" artboards. The result card at the
 * bottom uses the regular theme colors.
 */
export const scannerColors = {
  background: '#14170F',
  /** Dims everything outside the viewfinder. */
  mask: 'rgba(8, 10, 6, 0.55)',
  /** Close and flashlight buttons. */
  roundButton: 'rgba(20, 23, 15, 0.6)',
  /** "Type the code" and "Search instead". */
  ghostButton: 'rgba(20, 23, 15, 0.5)',
  ghostBorder: 'rgba(245, 255, 243, 0.4)',
  /** "Adding to …" chip. */
  chip: 'rgba(245, 255, 243, 0.94)',
  onChip: '#1B1C18',
  chipIconBackground: '#003907',
  chipIcon: '#8CD986',
  text: '#F5FFF3',
  textMuted: '#C1C9BB',
  icon: '#FFFFFF',
  tallyBackground: 'rgba(140, 217, 134, 0.18)',
  tallyText: '#BAF1B3',
  /** Viewfinder corners and badge, by state. */
  ready: '#FFFFFF',
  added: '#8CD986',
  already: '#FFB781',
  unknown: '#F5FFF3',
  sweep: '#8CD986',
  sweepGlow: 'rgba(140, 217, 134, 0.6)',
  onBadge: '#14170F',
} as const;
