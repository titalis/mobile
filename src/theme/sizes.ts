/**
 * Component sizes from the canvas.
 * Lists get used one-handed in a supermarket aisle, so every touch target is at least 48 dp.
 */
export const sizes = {
  minTouchTarget: 48,
  button: 48, // pill buttons (M3 is 40; bigger for one-handed use)
  iconButton: 40, // stepper −/+ buttons
  chip: 40, // filter chips
  listItemMin: 72, // two-line list item
  stateRowMin: 56, // pantry state row
  snackbarMin: 56,
  fabExtended: 56, // "Scan to add" extended FAB height
  fabLarge: 96, // scan FAB
  checkbox: 20,
  icon: 24,
  iconLarge: 40, // icon inside the large FAB
} as const;
