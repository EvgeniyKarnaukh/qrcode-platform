import type { StoredAddress } from "./receipt.ts";

/** An order paid by bank transfer against an invoice. The number of codes is the order's quantity. */
export const INVOICE_SKU = "invoice";

export const INVOICE_LIMITS = { minCodes: 2, maxCodes: 100_000, maxTotal: 100_000_000 } as const;

export interface InvoiceInput {
  email: string;
  name: string;
  address: StoredAddress;
  country: string;
  taxId: string | null;
  /** The customer's purchase order number or other reference. */
  reference: string | null;
  codes: number;
  /** Cents, VAT included, like every price we sell at. */
  total: number;
  /** YYYY-MM-DD */
  dueOn: string;
}

export type InvoiceField = "email" | "name" | "address" | "country" | "codes" | "total" | "dueOn";

/** "6900", "6,900.50", "6 900,50" → cents. Null when it is not a clear positive amount. */
export function parseEuros(value: string): number | null {
  const text = value.replace(/[€\s]/g, "");
  const match = /^(\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?:\.\d{3})+)(?:([.,])(\d{1,2}))?$/.exec(text);
  if (!match) return null;
  const [, whole, decimalMark, decimals = ""] = match;
  // "1,234,5" would use one mark for two jobs: refuse rather than guess an amount of money.
  if (decimalMark && whole.includes(decimalMark)) return null;
  const cents = Number(whole.replace(/[.,]/g, "")) * 100 + Number(decimals.padEnd(2, "0"));
  return cents > 0 ? cents : null;
}

/** A real calendar date as YYYY-MM-DD. */
export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Today in Ireland, where the company and its bank account are. */
export const dublinDate = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Dublin" }).format(now);

/** Checks what the admin typed. Returns the clean invoice or the first field that is wrong. */
export function parseInvoice(
  get: (field: string) => string,
  now: Date,
): { ok: true; invoice: InvoiceInput } | { ok: false; field: InvoiceField } {
  const text = (field: string, max = 200) => get(field).trim().slice(0, max);
  const email = text("email", 254).toLowerCase();
  const country = text("country").toUpperCase();
  const codes = Number(text("codes"));
  const total = parseEuros(text("total"));
  const dueOn = text("dueOn");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, field: "email" };
  if (!text("name")) return { ok: false, field: "name" };
  if (!text("line1") || !text("city")) return { ok: false, field: "address" };
  if (!/^[A-Z]{2}$/.test(country)) return { ok: false, field: "country" };
  if (!Number.isInteger(codes) || codes < INVOICE_LIMITS.minCodes || codes > INVOICE_LIMITS.maxCodes) {
    return { ok: false, field: "codes" };
  }
  if (total === null || total > INVOICE_LIMITS.maxTotal) return { ok: false, field: "total" };
  if (!isDate(dueOn) || dueOn < dublinDate(now)) return { ok: false, field: "dueOn" };

  return {
    ok: true,
    invoice: {
      email,
      name: text("name"),
      address: {
        line1: text("line1"),
        line2: text("line2") || null,
        postal_code: text("postalCode") || null,
        city: text("city"),
        country,
      },
      country,
      taxId: text("taxId", 50) || null,
      reference: text("reference", 100) || null,
      codes,
      total,
      dueOn,
    },
  };
}

/** True when the setting already names the account, so the invoice must not print the name twice. */
export const namesAccount = (lines: string[]) => lines.some((line) => /^account (name|holder)\b/i.test(line));

/** Bank details from the INVOICE_BANK_DETAILS setting: one per line, or separated by ";". */
export const bankDetailLines = (setting: string | undefined): string[] =>
  (setting ?? "")
    .split(/[\n;]/)
    .map((line) => line.trim())
    .filter(Boolean);
