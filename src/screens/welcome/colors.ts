import { useColorScheme } from 'react-native';

import { cartColors, lightColors, palette } from '@/theme';

/**
 * Colors used only on the Welcome screen.
 * The canvas draws this screen in Light only, so the Dark values are our own:
 * the sign-in buttons follow Google's and Apple's dark-background button styles.
 */
const welcomeColors = {
  light: {
    heroCircle: cartColors.mint.background, // "Welcome backdrop" on the App patterns board
    googleButton: '#FFFFFF',
    googleButtonBorder: lightColors.outlineVariant,
    googleButtonLabel: lightColors.onSurface,
    appleButton: '#000000',
    appleButtonLabel: '#FFFFFF',
  },
  dark: {
    heroCircle: palette.primary[10],
    googleButton: '#131314', // Google "dark" sign-in button
    googleButtonBorder: '#8E918F',
    googleButtonLabel: '#E3E3E3',
    appleButton: '#FFFFFF', // Apple "white" sign-in button for dark backgrounds
    appleButtonLabel: '#000000',
  },
} as const;

export type WelcomeColors = (typeof welcomeColors)['light' | 'dark'];

export function useWelcomeColors(): WelcomeColors {
  return useColorScheme() === 'dark' ? welcomeColors.dark : welcomeColors.light;
}
