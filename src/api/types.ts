/**
 * Response shapes (DTOs) of the Titalis backend.
 * Mirrors `src/repositories/carts.ts` and `src/repositories/products.ts` in
 * github.com/titalis/backend. Dates arrive as ISO strings over JSON.
 * Keep in sync when the backend changes.
 */

// ── Carts ────────────────────────────────────────────────────────────────────

export type CartRole = 'owner' | 'member';

/** An entry of `GET /carts`. */
export type CartSummary = {
  id: string;
  name: string;
  /** The current user's role in this cart. */
  role: CartRole;
  itemCount: number;
  memberCount: number;
  /** The current user's favorite. Personal: each member has at most one. */
  isFavorite: boolean;
  createdAt: string;
  /** Changes on any edit to the cart, its items or its members. */
  updatedAt: string;
  /** The first 3 members, in the same order as `GET /carts/:id`. `memberCount` has the full count. */
  members: CartMemberPreview[];
  /** Same as `totals` in `GET /carts/:id`. */
  totals: CartStoreTotal[];
  /** Same as `estimate` in `GET /carts/:id`. */
  estimate: CartEstimate | null;
};

/** `GET /carts`, in Home order: the favorite first, then the rest oldest first. */
export type CartListResponse = {
  carts: CartSummary[];
};

/** One store's current price for a product in a cart. */
export type CartOffer = {
  provider: string;
  providerSlug: string;
  /** Per unit, or per kg when the item's `unit` is 'kg'. */
  price: number;
  /** price × quantity, rounded to the cent. */
  lineTotal: number;
  currency: string;
};

/** How `quantity` and `offers[].price` are measured. */
export type CartItemUnit = 'kg' | 'unit';

export type CartItem = {
  productId: string;
  ean: string | null;
  plu: string | null;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  weighable: boolean;
  unit: CartItemUnit;
  /** Whole number for 'unit' items; up to 3 decimals (kg) for weighable ones. */
  quantity: number;
  /** Who first added it. null if their account was deleted. */
  addedBy: { userId: string; name: string | null } | null;
  addedAt: string;
  updatedAt: string;
  /** Every store that sells it today. Empty if none does. */
  offers: CartOffer[];
};

/** One store's total for the whole cart. */
export type CartStoreTotal = {
  provider: string;
  providerSlug: string;
  currency: string;
  /** Only counts the products this store sells. */
  total: number;
  itemsAvailable: number;
  /** Products in the cart this store doesn't sell. A store missing items looks cheaper. */
  itemsMissing: number;
};

/**
 * The cart's estimated total: each item at the lowest price any store has
 * today, times its quantity. Null for an empty cart or one with no prices.
 */
export type CartEstimate = {
  currency: string;
  total: number;
  /** Items with at least one price; all of them are in `total`. */
  itemsPriced: number;
  /** Items no store sells today; not in `total`. */
  itemsUnpriced: number;
};

/** A member as listed in `GET /carts`. */
export type CartMemberPreview = {
  userId: string;
  name: string | null;
  role: CartRole;
};

export type CartMember = {
  userId: string;
  /** Never the email. Apple users may have no name. */
  name: string | null;
  role: CartRole;
  joinedAt: string;
};

/** `GET /carts/:id`, and the response of every call that changes a cart. */
export type CartDetail = {
  id: string;
  name: string;
  role: CartRole;
  /** The current user's favorite. Personal: each member has at most one. */
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  /** Owner first, then by join order. */
  members: CartMember[];
  itemCount: number;
  items: CartItem[];
  /** One entry per store that sells at least one product in the cart. */
  totals: CartStoreTotal[];
  estimate: CartEstimate | null;
};

/** `POST /carts/:id/invites`. The code is shown once; build the share link around it. */
export type CartInvite = {
  id: string;
  code: string;
  expiresAt: string;
};

// ── Products ─────────────────────────────────────────────────────────────────

/** One store's current price for a product (barcode lookup and search). */
export type ProductOffer = {
  provider: string;
  providerSlug: string;
  price: number;
  /** Price per reference unit (e.g. per kg or litre), when the store publishes it. */
  unitPrice: number | null;
  currency: string;
  updatedAt: string;
};

export type ProductCategory = {
  id: string;
  name: string;
  path: string | null;
};

/** `GET /products/:barcode` (EAN, UPC-A or PLU). */
export type ProductLookup = {
  id: string;
  /** The barcode that matched, and what kind it is. */
  barcode: string;
  barcodeKind: string;
  ean: string | null;
  plu: string | null;
  name: string;
  brand: string | null;
  weighable: boolean;
  format: string | null;
  unit: string | null;
  image: string | null;
  pdpUrl: string;
  categoryPath: string | null;
  categories: ProductCategory[];
  offers: ProductOffer[];
};

/** An entry of `GET /products/search`. */
export type ProductSearchResult = {
  id: string;
  name: string;
  brand: string | null;
  ean: string | null;
  plu: string | null;
  image: string | null;
  categoryPath: string | null;
  weighable: boolean;
  format: string | null;
  unit: string | null;
  /** One entry per store that sells it, ordered by store name. Empty if none does. */
  offers: ProductOffer[];
};

/** `GET /products/search?q=…&limit=…&offset=…`. `total`, `limit` and `offset` count products. */
export type ProductSearchResponse = {
  query: string;
  total: number;
  limit: number;
  offset: number;
  results: ProductSearchResult[];
};

// ── Assistant ────────────────────────────────────────────────────────────────

/** One earlier turn of a `POST /chat` conversation. */
export type ChatTurn = { role: 'user' | 'assistant'; content: string };

/** `POST /chat` (legacy): the assistant's text reply. */
export type ChatResponse = {
  reply: string;
  toolCalls: { toolName: string; input: unknown }[];
  model: string;
};

/** A cart the assistant shows (`show_cart`): exactly what `GET /carts/:id` returns. */
export type CartBlock = { type: 'cart'; cart: CartDetail };

/**
 * Structured content in an answer, told apart by `type`. The backend will add types;
 * the app draws the ones it knows and ignores the rest.
 */
export type ChatBlock = CartBlock | { type: string };

/** `POST /chat/v2`: the text reply plus blocks to draw under it. */
export type ChatV2Response = { reply: string; blocks: ChatBlock[] };
