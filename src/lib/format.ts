/**
 * Formats a price for display, e.g. 48300 → "$ 48.300" (Argentine style:
 * dot for thousands, no cents). Totals are estimates, so cents are rounded off.
 */
export function formatPrice(amount: number, currency = 'ARS'): string {
  const rounded = Math.round(amount);
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const symbol = currency === 'ARS' || currency === 'USD' ? '$' : currency;
  return `${rounded < 0 ? '-' : ''}${symbol} ${digits}`;
}

/** "1 item", "14 items". */
export function formatItemCount(count: number): string {
  return `${count} ${count === 1 ? 'item' : 'items'}`;
}

/** "2×" for unit items, "1.5 kg" for weighable ones. */
export function formatQuantity(quantity: number, unit: 'kg' | 'unit'): string {
  if (unit === 'kg') return `${quantity.toLocaleString('es-AR', { maximumFractionDigits: 3 })} kg`;
  return `${quantity}×`;
}
