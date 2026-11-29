/**
 * What we sell. Prices live in Stripe and are found by lookup key, so a price
 * change in Stripe needs no deploy. Amounts here are for display and checks only.
 * Plan prices incl. 23 % VAT: one code €29, 10 codes €199, 50 codes €690.
 */
export const SKUS = {
  permanent_single: { lookupKey: "ltqr_permanent_single_eur", codes: 1, amount: 2900, currency: "eur" },
} as const;

export type Sku = keyof typeof SKUS;

export function formatPrice(amount: number, currency: string): string {
  const value = amount % 100 === 0 ? String(amount / 100) : (amount / 100).toFixed(2);
  return currency.toLowerCase() === "eur" ? `€${value}` : `${value} ${currency.toUpperCase()}`;
}
