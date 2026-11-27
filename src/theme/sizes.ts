/**
 * Component sizes from the canvas.
 * Lists get used one-handed in a supermarket aisle, so every touch target is at least 48 dp.
 */
export const sizes = {
  minTouchTarget: 48,
  button: 48, // pill buttons (M3 is 40; bigger for one-handed use)
  buttonLarge: 56, // full-width sign-in buttons
  iconButton: 40, // stepper −/+ buttons
  chip: 40, // filter chips
  listItemMin: 72, // two-line list item
  stateRowMin: 56, // pantry state row
  snackbarMin: 56,
  fabExtended: 56, // "Scan to add" extended FAB height
  fabLarge: 96, // scan FAB
  searchBar: 56, // search pill (App patterns)
  thumbnail: 56, // product image in a search result row
  tile: 40, // cart color tile, small icon tiles
  productCardWidth: 144,
  checkbox: 20,
  icon: 24,
  iconLarge: 40, // icon inside the large FAB
} as const;
