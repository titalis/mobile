/**
 * Shape scale: corner radii.
 * Source: "Grocery App Design System" canvas → "Shape, spacing & components".
 */
export const radius = {
  none: 0, // full-screen scanner
  xs: 4, // badges
  sm: 8, // chips, status tags
  md: 12, // snackbars, menus
  lg: 16, // cards, list groups, FAB
  xl: 28, // sheets, large FAB
  full: 9999, // pill: buttons, steppers
} as const;

export type Radius = keyof typeof radius;
