# Navigation

Every route in the app and how screens connect. Routes are files in
[`src/app/`](../src/app) (Expo Router). **Update this file in the same PR
whenever a route or navigation edge changes**, and copy the graph into the PR
description with the changes highlighted (see "Highlighting changes in a PR").

## Graph

```mermaid
flowchart TD
  root["<b>Root stack</b><br/>src/app/_layout.tsx<br/>splash until fonts + session load"]

  root -- "signed out" --> signIn["<b>/sign-in</b><br/>Welcome<br/><i>fade</i>"]
  root -- "signed in" --> appStack["<b>(app) stack</b><br/>src/app/(app)/_layout.tsx"]

  appStack --> home["<b>/</b><br/>Home · carts summary"]

  home -- "search bar" --> search["<b>/search</b><br/>Product search<br/><i>fade</i>"]
  home -- "Scan button" --> scanner["<b>/scanner</b><br/>Barcode scanner<br/><i>full-screen modal</i>"]
  scanner -. "Search instead (replace)" .-> search
  home -- "cart card" --> cartDetail["<b>/cart/[id]</b><br/>Cart detail"]
  cartDetail -- "Scan button (cartId)" --> scanner
  search -- "result photo or name" --> product["<b>/product/[id]</b><br/>Product detail · prices by store"]
  cartDetail -- "item row (cartId)" --> product
  scanner -- "scanned product (cartId)" --> product
  home -- "Add cart tile" --> addCart["<b>/add-cart</b><br/>Add a cart · create or join<br/><i>form sheet</i>"]
  addCart -. "Create a cart (replace)" .-> newCart["<b>/new-cart</b><br/>New cart<br/><i>form sheet</i>"]
  addCart -. "Join a cart (replace)" .-> join["<b>/join</b><br/>Join a cart · invite code<br/><i>form sheet</i>"]
  join -. "Back (replace)" .-> addCart
  join -- "joined (closes the sheet)" --> cartDetail
  cartDetail -. "Delete cart (dismissTo)" .-> home
  search -- "Add, with no carts" --> addCart
  cartDetail -- "Add an item (cartId)" --> search
  home -- "Ask Tita (below Scan)" --> assistant["<b>/assistant</b><br/>Voice assistant<br/><i>full-screen modal</i>"]
  assistant -- "Open cart (end of a cart's row)" --> cartDetail
  assistant -- "product in a cart's row (cartId)" --> product

  classDef layout fill:#EDEEEB,stroke:#72796C,color:#1B1C18
  classDef screen fill:#FFFFFF,stroke:#1C6D23,color:#1B1C18
  class root,appStack layout
  class signIn,home,search,newCart,scanner,cartDetail,product,addCart,join,assistant screen
```

Solid arrows are `router.push` (back returns to the previous screen); dotted
arrows are `router.replace` (the current screen is swapped out) or
`router.dismissTo` (screens are closed back to that one). Signing in
or out swaps the whole tree: `Stack.Protected` guards in the root layout show
either `sign-in` or `(app)`, never both.

## Routes

| Route | File | Presentation | Params | Opened from |
|---|---|---|---|---|
| `/sign-in` | `src/app/sign-in.tsx` | Stack, fade | None | App launch when signed out |
| `/` | `src/app/(app)/index.tsx` | Stack, no header | None | App launch when signed in |
| `/search` | `src/app/(app)/search.tsx` | Stack, fade, no header | `cartId?`: "Add" adds straight to this cart, and products open on it | Home search bar; scanner "Search instead"; cart detail "Add an item" (with `cartId`) |
| `/new-cart` | `src/app/(app)/new-cart.tsx` | Form sheet, fits content, grabber | None | "Add a cart" sheet → "Create a cart" (replaces it) |
| `/add-cart` | `src/app/(app)/add-cart.tsx` | Form sheet, fits content, grabber | None | Home "Add cart" tile; "Back" in the join sheet (replaces it); search "Add" when you have no carts |
| `/join` | `src/app/(app)/join.tsx` | Form sheet, fits content, grabber | `code?`: fills the field. Invite links use this path (see README, "Sharing a cart") | "Add a cart" sheet → "Join a cart" (replaces it) |
| `/cart/[id]` | `src/app/(app)/cart/[id].tsx` | Stack, no header | `id`: the cart | Home cart cards ("Up next" and the grid); joining a cart (the join sheet closes first); "Open" at the end of a cart in an assistant answer |
| `/scanner` | `src/app/(app)/scanner.tsx` | Full-screen modal, slides up | `cartId?`: cart to scan into (default: the "Up next" cart) | Home "Scan" button; cart detail "Scan" button (with `cartId`) |
| `/assistant` | `src/app/(app)/assistant.tsx` | Full-screen modal, fade, no header | None | Home's "Ask Tita" button, below Scan ("Ask Tita, your shopping assistant") |
| `/product/[id]` | `src/app/(app)/product/[id].tsx` | Stack, no header | `id`: the product; `cartId?`: the cart its bottom bar acts on. The list leaves the product in `rememberProduct` (`src/lib/product-summary.ts`) before opening it | Search result photo or name; cart detail item row (with `cartId`); scanner's scanned product (with `cartId`); a product in a cart in an assistant answer (with `cartId`) |

## Highlighting changes in a PR

Copy the graph above (as updated by your PR) and add these lines at the end,
assigning the nodes your PR touches:

```text
  classDef added fill:#BAF1B3,stroke:#1C6D23,stroke-width:3px,color:#072100
  classDef changed fill:#FFDCC4,stroke:#934B00,stroke-width:3px,color:#2B1700
  classDef removed fill:#FFDAD3,stroke:#B72220,stroke-width:3px,stroke-dasharray:6 4,color:#3A0B00
  class cartDetail added
  class home changed
```

Color new edges too. Edges are numbered from 0 in the order they're written
in the diagram, so count to yours and add a `linkStyle` line. The graph above
has edges 0–21, so the first edge a PR appends is 22:

```text
  linkStyle 22 stroke:#1C6D23,stroke-width:3px
```

Put a legend line under the diagram in the PR, e.g. "🟩 added · 🟧 changed ·
🟥 removed".
