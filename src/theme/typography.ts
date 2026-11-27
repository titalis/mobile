import type { TextStyle } from 'react-native';
// Import each weight from its own path so only these 4 files are bundled
// (the package root pulls in all 14 Figtree files).
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';

/**
 * Typography: Figtree (Google Fonts, OFL) with the Material 3 type scale.
 * Source: "Grocery App Design System" canvas → "Typography".
 * Sizes follow M3; weights are tuned up for a warmer voice.
 *
 * Each weight is its own font file, so weight is set through `fontFamily`.
 * We don't set `fontWeight`, which would make Android/iOS fake the weight or
 * fall back to the system font.
 */

/** Font files for `useFonts`. Keys are the fontFamily names used below. */
export const fontAssets = {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
};

export const fonts = {
  regular: 'Figtree_400Regular', // 400
  medium: 'Figtree_500Medium', // 500
  semiBold: 'Figtree_600SemiBold', // 600
  bold: 'Figtree_700Bold', // 700
} as const;

export const typography = {
  displayLarge: { fontFamily: fonts.bold, fontSize: 57, lineHeight: 64, letterSpacing: -0.25 },
  displayMedium: { fontFamily: fonts.bold, fontSize: 45, lineHeight: 52, letterSpacing: 0 },
  displaySmall: { fontFamily: fonts.bold, fontSize: 36, lineHeight: 44, letterSpacing: 0 },

  headlineLarge: { fontFamily: fonts.semiBold, fontSize: 32, lineHeight: 40, letterSpacing: 0 },
  headlineMedium: { fontFamily: fonts.semiBold, fontSize: 28, lineHeight: 36, letterSpacing: 0 },
  headlineSmall: { fontFamily: fonts.semiBold, fontSize: 24, lineHeight: 32, letterSpacing: 0 },

  titleLarge: { fontFamily: fonts.semiBold, fontSize: 22, lineHeight: 28, letterSpacing: 0 },
  titleMedium: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  titleSmall: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },

  bodyLarge: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, letterSpacing: 0.5 },
  bodyMedium: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, letterSpacing: 0.25 },
  bodySmall: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },

  labelLarge: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  labelMedium: { fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  labelSmall: { fontFamily: fonts.semiBold, fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },

  // Brand styles: scale sizes with bold weight and tighter tracking (Welcome screen).
  /** App name next to the logo. titleLarge size, 700, -0.01em */
  brandWordmark: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.22 },
  /** Hero headline. displaySmall size, 700, -0.02em */
  brandHero: { fontFamily: fonts.bold, fontSize: 36, lineHeight: 44, letterSpacing: -0.72 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

/**
 * Dynamic Type: keep font scaling on everywhere. Display and Headline are capped
 * at 1.6×. List items and body text are never capped.
 */
export const maxFontSizeMultiplier: Partial<Record<TypographyVariant, number>> = {
  displayLarge: 1.6,
  displayMedium: 1.6,
  displaySmall: 1.6,
  headlineLarge: 1.6,
  headlineMedium: 1.6,
  headlineSmall: 1.6,
  brandHero: 1.6,
};

/** Use for quantities and prices so "2×" and "12×" line up in lists. */
export const tabularNums = { fontVariant: ['tabular-nums'] } as const satisfies TextStyle;
