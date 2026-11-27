import type { ColorScheme } from './colors';

/**
 * Elevation: tone first, shadow second.
 * Source: "Grocery App Design System" canvas → "Shape, spacing & components".
 *
 * Each level raises the surface to a lighter or darker container role, then adds
 * a shadow. In dark mode the change in surface tone carries most of the effect.
 * Shadows are `boxShadow` strings.
 */
export const shadows = {
  none: undefined,
  level1: '0 1px 2px rgba(0, 0, 0, 0.25), 0 1px 3px 1px rgba(0, 0, 0, 0.12)',
  level2: '0 1px 2px rgba(0, 0, 0, 0.25), 0 2px 6px 2px rgba(0, 0, 0, 0.12)',
  level3: '0 4px 8px 3px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.25)',
  /** Soft shadow for white cards (canvas → "App patterns"). Use with `colors.card`. */
  card: '0 1px 2px rgba(24, 29, 19, 0.08), 0 2px 8px rgba(24, 29, 19, 0.06)',
} as const;

export const elevation = {
  /** Screen background. On the canvas it has a 1 dp outlineVariant border instead of a shadow. */
  level0: { surface: 'surface', shadow: shadows.none },
  /** Cards. */
  level1: { surface: 'surfaceContainerLow', shadow: shadows.level1 },
  /** Navigation bar. */
  level2: { surface: 'surfaceContainer', shadow: shadows.level2 },
  /** FAB, sheets, snackbars. */
  level3: { surface: 'surfaceContainerHigh', shadow: shadows.level3 },
} as const satisfies Record<string, { surface: keyof ColorScheme; shadow: string | undefined }>;

export type ElevationLevel = keyof typeof elevation;

/** Background + shadow style for an elevation level, e.g. `elevationStyle(colors, 'level1')`. */
export function elevationStyle(colors: ColorScheme, level: ElevationLevel) {
  const { surface, shadow } = elevation[level];
  return { backgroundColor: colors[surface], boxShadow: shadow };
}
