/**
 * What we sell. Prices live in Stripe and are found by lookup key, so a price
 * change in Stripe needs no deploy. Amounts here are for display and checks only.
 * Plan prices incl. 23 % VAT: one code €29, 10 codes €199, 50 codes €690.
 */
export const SKUS = {
  permanent_single: { lookupKey: "ltqr_permanent_single_eur", codes: 1, amount: 2900, currency: "eur" },
  pack_10: { lookupKey: "ltqr_pack_10_eur", codes: 10, amount: 19900, currency: "eur" },
  pack_50: { lookupKey: "ltqr_pack_50_eur", codes: 50, amount: 69000, currency: "eur" },
} as const;

export type Sku = keyof typeof SKUS;

/** Packs add credits to the account; each credit makes one permanent code. */
export const PACK_SKUS = ["pack_10", "pack_50"] as const;
export type PackSku = (typeof PACK_SKUS)[number];

export const isPackSku = (value: unknown): value is PackSku =>
  typeof value === "string" && (PACK_SKUS as readonly string[]).includes(value);

/** Price of one code inside a pack, in cents, rounded to the cent. */
export const pricePerCode = (sku: Sku) => Math.round(SKUS[sku].amount / SKUS[sku].codes);

/** How much a pack saves against buying the same number of single codes, in whole percent. */
export function packSavingPercent(sku: PackSku): number {
  const single = SKUS.permanent_single.amount * SKUS[sku].codes;
  return Math.round(((single - SKUS[sku].amount) / single) * 100);
}

export function formatPrice(amount: number, currency: string): string {
  const value = amount % 100 === 0 ? String(amount / 100) : (amount / 100).toFixed(2);
  return currency.toLowerCase() === "eur" ? `€${value}` : `${value} ${currency.toUpperCase()}`;
}
