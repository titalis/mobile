/**
 * Spacing: a 4 dp grid.
 * Source: "Grocery App Design System" canvas → "Shape, spacing & components".
 * Use with `gap`, `padding` and `margin`. If a value falls between steps, use the nearest step.
 */
export const spacing = {
  xxs: 2, // nudge between an icon and its label
  xs: 4, // inside chips
  sm: 8, // between chips
  md: 12, // list item vertical padding
  lg: 16, // screen margin, card padding
  xl: 24, // between sections
  xxl: 32, // header to content
  xxxl: 48, // empty states
} as const;

export type Spacing = keyof typeof spacing;
