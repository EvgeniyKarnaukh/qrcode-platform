/**
 * gs1: GS1 Digital Link addresses for products (GS1 Digital Link Standard: URI Syntax, release 1.7).
 * Pure domain code, safe in the browser.
 */
export type { DigitalLinkInput, DigitalLinkIssue, DigitalLinkResult } from "./domain/digital-link.ts";
export { buildDigitalLink } from "./domain/digital-link.ts";
export type { GtinIssue, GtinResult } from "./domain/gtin.ts";
export { gtinCheckDigit, parseGtin } from "./domain/gtin.ts";
