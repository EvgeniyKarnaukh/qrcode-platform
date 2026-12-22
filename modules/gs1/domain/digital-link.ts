import { parseGtin, type GtinIssue } from "./gtin.ts";

export interface DigitalLinkInput {
  /** The brand's own website, already checked as a safe https address. Only the domain is used. */
  website: string;
  gtin: string;
  /** Batch or lot number, AI (10). */
  batch: string;
  /** Serial number, AI (21). */
  serial: string;
  /** Expiry date as YYYY-MM-DD, AI (17). */
  expiry: string;
}

export type DigitalLinkIssue =
  | GtinIssue
  | "website-empty"
  | "website-not-domain"
  | "batch-invalid"
  | "serial-invalid"
  | "expiry-invalid";

export type DigitalLinkResult =
  | { ok: true; url: string; gtin14: string }
  | { ok: false; issue: DigitalLinkIssue };

/** GS1 character set 82, up to 20 characters: what AI (10) and AI (21) may hold. No spaces. */
const CSET82_20 = /^[A-Za-z0-9!"%&'()*+,\-./:;<=>?_]{1,20}$/;

/** encodeURIComponent leaves ! ' ( ) * as they are; the standard asks for them to be encoded too. */
function encode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
}

/** "." and ".." alone are path navigation: browsers drop them, and the number is lost. */
const isValidId = (value: string) => CSET82_20.test(value) && !/^\.{1,2}$/.test(value);

/** YYYY-MM-DD to YYMMDD; null when the day does not exist. */
function gs1Date(value: string): string | null {
  const match = /^20(\d{2})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return match.slice(1).join("");
}

/** The bare origin, or null when the address has more than a domain. */
function originOf(website: string): string | null {
  try {
    const url = new URL(website);
    if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

/**
 * https://brand.example/01/<GTIN-14>[/10/<batch>][/21/<serial>][?17=<YYMMDD>]
 * The order of the path parts is fixed by the standard; the expiry date is a data attribute.
 */
export function buildDigitalLink(input: DigitalLinkInput): DigitalLinkResult {
  const gtin = parseGtin(input.gtin);
  if (!gtin.ok) return gtin;

  if (!input.website.trim()) return { ok: false, issue: "website-empty" };
  const origin = originOf(input.website.trim());
  if (!origin) return { ok: false, issue: "website-not-domain" };

  const batch = input.batch.trim();
  const serial = input.serial.trim();
  if (batch && !isValidId(batch)) return { ok: false, issue: "batch-invalid" };
  if (serial && !isValidId(serial)) return { ok: false, issue: "serial-invalid" };
  const expiry = input.expiry ? gs1Date(input.expiry) : "";
  if (expiry === null) return { ok: false, issue: "expiry-invalid" };

  let url = `${origin}/01/${gtin.gtin14}`;
  if (batch) url += `/10/${encode(batch)}`;
  if (serial) url += `/21/${encode(serial)}`;
  if (expiry) url += `?17=${expiry}`;
  return { ok: true, url, gtin14: gtin.gtin14 };
}
