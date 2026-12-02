import { useColorScheme } from 'react-native';

/**
 * Color roles (Material 3 style) for Light and Dark.
 * Source: "Grocery App Design System" canvas → "Color · Roles (light & dark)".
 *
 * Components only reference roles (e.g. `colors.primaryContainer`), never raw hex values.
 * Dark mode is a different mapping over the same tonal palettes (see `palette.ts`).
 * Every "on" pair passes 4.5:1 contrast.
 *
 * Roles marked "derived" aren't drawn on the canvas; they follow the standard
 * M3 tone mapping over the canvas palettes.
 */
export type ColorScheme = {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;

  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;

  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;

  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;

  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;

  outline: string;
  outlineVariant: string;

  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;

  shadow: string;
  /** Behind bottom sheets and dialogs. */
  scrim: string;
  /**
   * The red layer under a cart item being swiped to delete ("Cart · swipe to delete"), and its
   * darker shade once letting go would delete. The same in both modes, like the board.
   */
  swipeDelete: string;
  swipeDeleteArmed: string;
  onSwipeDelete: string;
  /** The sparkle "Ask the assistant" button in Home's search bar. Its icon is `primary`. */
  assistantButton: string;

  // App patterns (canvas → "App patterns")
  /** White card: search bar, product cards, result rows, sheets. Pair with `shadows.card`. */
  card: string;
  /** Dark green "Up next" feature card. */
  feature: string;
  onFeature: string;
  /** Labels on the feature card ("UP NEXT"), progress fill. */
  featureLabel: string;
  featureLabelMuted: string;
  /** The one warm accent allowed on the feature card. */
  featureAccent: string;
  /** Progress track on the feature card. */
  featureTrack: string;
  /** Dark overlay on the camera around the scanner viewfinder. */
  cameraOverlay: string;
  /** Loading placeholder blocks, and the light that sweeps across them. */
  skeleton: string;
  skeletonHighlight: string;
};

export const lightColors: ColorScheme = {
  primary: '#1C6D23',
  onPrimary: '#FFFFFF',
  primaryContainer: '#BAF1B3',
  onPrimaryContainer: '#072100',

  secondary: '#50634D',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#D7E7D4',
  onSecondaryContainer: '#0F1F0B',

  tertiary: '#934B00',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FFDCC4',
  onTertiaryContainer: '#2B1700',

  error: '#B72220',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD3',
  onErrorContainer: '#3A0B00',

  background: '#F4F8F0', // pastel sage app background; replaces neutral surface on every screen
  onBackground: '#1B1C18',
  surface: '#F9F9F8', // N98
  onSurface: '#1B1C18',
  surfaceVariant: '#DFE4DA', // derived: NV90
  onSurfaceVariant: '#42493D',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F3F4F1',
  surfaceContainer: '#EDEEEB',
  surfaceContainerHigh: '#E8E8E5',
  surfaceContainerHighest: '#E2E3DF',

  outline: '#72796C',
  outlineVariant: '#C1C9BB',

  inverseSurface: '#30312C',
  inverseOnSurface: '#F0F1EE',
  inversePrimary: '#8CD986',

  shadow: '#000000',
  scrim: 'rgba(24, 29, 19, 0.40)',
  swipeDelete: '#B72220', // E40
  swipeDeleteArmed: '#93000F', // E30
  onSwipeDelete: '#FFFFFF',
  assistantButton: '#E3F5E0',

  card: '#FFFFFF',
  feature: '#003907', // P20
  onFeature: '#F5FFF3', // P99
  featureLabel: '#8CD986', // P80
  featureLabelMuted: '#B6CDB3', // S80
  featureAccent: '#FFB781', // T80
  featureTrack: 'rgba(245, 255, 243, 0.16)',
  cameraOverlay: 'rgba(8, 10, 6, 0.55)',
  skeleton: '#E9EFE5',
  skeletonHighlight: '#F7FAF5', // pale sage, close to the background
};

export const darkColors: ColorScheme = {
  primary: '#8CD986',
  onPrimary: '#003907',
  primaryContainer: '#005310',
  onPrimaryContainer: '#BAF1B3',

  secondary: '#B6CDB3',
  onSecondary: '#233521',
  secondaryContainer: '#394C36',
  onSecondaryContainer: '#D7E7D4',

  tertiary: '#FFB781',
  onTertiary: '#4D2600',
  tertiaryContainer: '#703800',
  onTertiaryContainer: '#FFDCC4',

  error: '#FFB4A6',
  onError: '#690003',
  errorContainer: '#93000F',
  onErrorContainer: '#FFDAD3',

  background: '#13140F', // = surface
  onBackground: '#E2E3DF',
  surface: '#13140F', // N6
  onSurface: '#E2E3DF',
  surfaceVariant: '#42493D', // derived: NV30
  onSurfaceVariant: '#C1C9BB',
  surfaceContainerLowest: '#0D0F08',
  surfaceContainerLow: '#1B1C18',
  surfaceContainer: '#1F201C',
  surfaceContainerHigh: '#292A26',
  surfaceContainerHighest: '#343531',

  outline: '#8C9386',
  outlineVariant: '#42493D',

  inverseSurface: '#E2E3DF',
  inverseOnSurface: '#30312C',
  inversePrimary: '#1C6D23', // derived: P40

  shadow: '#000000',
  scrim: 'rgba(0, 0, 0, 0.60)', // not on the canvas: darker so sheets separate from a dark screen
  swipeDelete: '#B72220', // E40, same as light
  swipeDeleteArmed: '#93000F', // E30
  onSwipeDelete: '#FFFFFF',
  assistantButton: '#005310', // not on the canvas: primaryContainer, so the light icon stands out

  // Not on the canvas (Light only). Dark choices are ours:
  card: '#1F201C', // surfaceContainer: shadows don't show on dark, so cards step up in tone
  feature: '#003907', // the feature card stays the same brand green in both modes
  onFeature: '#F5FFF3',
  featureLabel: '#8CD986',
  featureLabelMuted: '#B6CDB3',
  featureAccent: '#FFB781',
  featureTrack: 'rgba(245, 255, 243, 0.16)',
  cameraOverlay: 'rgba(8, 10, 6, 0.55)',
  // Not on the canvas (Light only): surface container tones on the dark card.
  skeleton: '#292A26',
  skeletonHighlight: '#343531',
};

export const colorSchemes = { light: lightColors, dark: darkColors } as const;

/**
 * Cart colors: each cart gets one pastel and keeps it everywhere it appears.
 * Source: canvas → "App patterns" → "Surfaces & cart colors".
 * Every pastel carries its own text colors, so it reads the same in Light and Dark.
 */
export const cartColors = {
  peach: { background: '#FFEDE2', tile: '#FFD6BA', ink: '#5B2D00', inkMuted: '#6B4A33' },
  butter: { background: '#FFF4D1', tile: '#FFE39A', ink: '#4A3500', inkMuted: '#5E5130' },
  sky: { background: '#E6EFFB', tile: '#C8DBF6', ink: '#0F2D52', inkMuted: '#3A4A60' },
  mint: { background: '#E3F5E0', tile: '#BAF1B3', ink: '#0F3A14', inkMuted: '#394C36' },
} as const;

export type CartColor = keyof typeof cartColors;

/** The order carts take the pastels in: Peach, Butter, Sky, Mint, then again. */
export const cartColorOrder: CartColor[] = ['peach', 'butter', 'sky', 'mint'];

export type CartColorSet = (typeof cartColors)[CartColor];

/**
 * Pantry-state semantics → color roles.
 * stock.ok / inCart → primary. stock.low / scan → tertiary. stock.out → error (use sparingly).
 */
export const stockRoles = {
  ok: { container: 'primaryContainer', onContainer: 'onPrimaryContainer' },
  low: { container: 'tertiaryContainer', onContainer: 'onTertiaryContainer' },
  out: { container: 'errorContainer', onContainer: 'onErrorContainer' },
} as const satisfies Record<string, { container: keyof ColorScheme; onContainer: keyof ColorScheme }>;

/** The current scheme's color roles. Follows the device's light/dark setting. */
export function useColors(): ColorScheme {
  return useColorScheme() === 'dark' ? darkColors : lightColors;
}
