export type GtinIssue = "gtin-empty" | "gtin-length" | "gtin-check-digit" | "gtin-restricted";

export type GtinResult = { ok: true; gtin14: string } | { ok: false; issue: GtinIssue };

/** Check digit for the digits before it: weights 3, 1, 3… from the right (GS1 General Specifications 7.9). */
export function gtinCheckDigit(body: string): number {
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    sum += Number(body[body.length - 1 - i]) * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Prefixes that never identify one product worldwide, so they must not go into a public link
 * (gs1.org/prefixes): 02, 04 and 2 are for use inside a shop or company, 98 and 99 are refund
 * receipts and coupons, seven leading zeros are company-internal. For a GTIN-8 they are 0 and 2.
 */
function isRestricted(digits: string): boolean {
  if (digits.length === 8) return /^[02]/.test(digits);
  const gtin13 = digits.padStart(14, "0").slice(1);
  return /^(02|04|2|98|99|0000000)/.test(gtin13);
}

/** Reads the number under a barcode (GTIN-8, 12, 13 or 14; spaces and hyphens allowed) as 14 digits. */
export function parseGtin(value: string): GtinResult {
  const digits = value.replace(/[\s-]/g, "");
  if (!digits) return { ok: false, issue: "gtin-empty" };
  if (!/^(\d{8}|\d{12,14})$/.test(digits)) return { ok: false, issue: "gtin-length" };
  if (gtinCheckDigit(digits.slice(0, -1)) !== Number(digits.at(-1))) return { ok: false, issue: "gtin-check-digit" };
  // A 14-digit field may hold a shorter number already filled with zeros.
  const short = /^0{6}[^0]/.test(digits) && digits.length === 14 ? digits.slice(6) : digits;
  if (isRestricted(short)) return { ok: false, issue: "gtin-restricted" };
  return { ok: true, gtin14: digits.padStart(14, "0") };
}
