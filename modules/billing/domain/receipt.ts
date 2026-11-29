import { SKUS, type Sku } from "./catalog.ts";

/**
 * The seller printed on every receipt (VAT invoice). Irish VAT law asks for the
 * supplier's name, address and VAT number on each invoice (VAT Consolidation Act 2010, s.66).
 */
export const SELLER = {
  name: "Axion Web Studio Limited",
  croNumber: "797850",
  vatNumber: "IE4480705KH",
  address: ["28 Hunters Lane, Hunters Wood", "Ballycullen, Dublin 24", "D24 FN32, Ireland"],
  email: "admin@axo.ie",
  website: "lifetimeqrcode.com",
} as const;

/**
 * Prices are VAT inclusive. While cross-border EU sales stay under the €10,000
 * yearly threshold, Irish VAT (23 %) applies to every sale. When OSS starts, this
 * is the one place that picks the rate.
 */
export const VAT_RATE_PERCENT = 23;

export interface ReceiptLine {
  sku: Sku;
  quantity: number;
  /** Codes the line delivers: 1 for a single code, 10 or 50 for a pack. */
  codes: number;
  /** Gross amount of the line in cents, after discount. */
  amount: number;
}

export interface ReceiptBuyer {
  email: string;
  name: string | null;
  /** Address lines as entered at checkout, empty when not asked. */
  address: string[];
  country: string | null;
  taxId: string | null;
}

export interface Receipt {
  number: string;
  /** ISO date-time the order was paid. */
  paidAt: string;
  livemode: boolean;
  currency: string;
  lines: ReceiptLine[];
  /** Gross before discount, cents. */
  subtotal: number;
  discount: number;
  /** What the buyer paid, cents, VAT included. */
  total: number;
  /** Net and VAT split of `total`. net + vat === total. */
  net: number;
  vat: number;
  vatRatePercent: number;
  buyer: ReceiptBuyer;
  /** Status today: a refunded order keeps its receipt, marked refunded. */
  status: "paid" | "refunded" | "disputed";
}

/** Splits a VAT-inclusive amount (cents) into net and VAT. VAT is rounded to the cent. */
export function splitVat(gross: number, ratePercent = VAT_RATE_PERCENT): { net: number; vat: number } {
  const vat = Math.round((gross * ratePercent) / (100 + ratePercent));
  return { net: gross - vat, vat };
}

export interface ReceiptOrderRow {
  receipt_number: string | null;
  paid_at: string | null;
  livemode: boolean;
  sku: string;
  quantity: number;
  status: string;
  email: string | null;
  currency: string | null;
  amount_total: number | null;
  amount_subtotal: number | null;
  amount_discount: number | null;
  buyer_name: string | null;
  buyer_address: StoredAddress | null;
  buyer_country: string | null;
  buyer_tax_id: string | null;
}

/** Stripe's address shape, as stored on the order. */
export interface StoredAddress {
  line1?: string | null;
  line2?: string | null;
  postal_code?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
}

export function addressLines(address: StoredAddress | null): string[] {
  if (!address) return [];
  const cityLine = [address.postal_code, address.city].filter(Boolean).join(" ");
  return [address.line1, address.line2, cityLine, address.state].filter((part): part is string => Boolean(part));
}

const isSku = (value: string): value is Sku => value in SKUS;

/** Builds the receipt of a paid order. Null when the order has no receipt yet. */
export function receiptFromOrder(row: ReceiptOrderRow): Receipt | null {
  if (!row.receipt_number || !row.paid_at || row.amount_total === null || !isSku(row.sku)) return null;
  const status = row.status === "refunded" || row.status === "disputed" ? row.status : "paid";
  const total = row.amount_total;
  const discount = row.amount_discount ?? 0;
  const { net, vat } = splitVat(total);
  return {
    number: row.receipt_number,
    paidAt: row.paid_at,
    livemode: row.livemode,
    currency: row.currency ?? SKUS[row.sku].currency,
    lines: [{ sku: row.sku, quantity: 1, codes: SKUS[row.sku].codes, amount: total }],
    subtotal: row.amount_subtotal ?? total + discount,
    discount,
    total,
    net,
    vat,
    vatRatePercent: VAT_RATE_PERCENT,
    buyer: {
      email: row.email ?? "",
      name: row.buyer_name,
      address: addressLines(row.buyer_address),
      country: row.buyer_country ?? row.buyer_address?.country ?? null,
      taxId: row.buyer_tax_id,
    },
    status,
  };
}
