/**
 * Paid dynamic codes of every type (ADR 0012). A non-link code stores the same text a static
 * code would hold (WIFI:…, BEGIN:VCARD…, mailto:…, tel:…, SMSTO:…, wa.me or Maps link, plain
 * text) in `destination`; the printed short link opens a hosted page built from it, so the
 * content can change after printing. These parsers read that text back for the page and the
 * edit form. Pure: safe in the Worker and in tests.
 */
import type { ContentType } from "@/modules/redirect";

export type HostedContent =
  | { type: "text"; text: string }
  | { type: "wifi"; ssid: string; password: string; security: "WPA" | "WEP" | "nopass"; hidden: boolean }
  | {
      type: "vcard";
      firstName: string;
      lastName: string;
      company: string;
      phone: string;
      email: string;
      website: string;
      vcard: string;
    }
  | { type: "email"; to: string; subject: string; body: string; href: string }
  | { type: "phone"; phone: string; href: string }
  | { type: "sms"; phone: string; message: string; href: string }
  /** wa.me and Google Maps links: the scan goes straight there. */
  | { type: "whatsapp"; href: string }
  | { type: "location"; href: string };

/** Splits on `sep` unless the separator is escaped with a backslash. */
function splitEscaped(value: string, sep: string): string[] {
  const out: string[] = [];
  let current = "";
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === "\\" && i + 1 < value.length) {
      current += value[i + 1];
      i++;
    } else if (ch === sep) {
      out.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  out.push(current);
  return out;
}

function parseWifi(text: string): HostedContent | null {
  if (!text.startsWith("WIFI:")) return null;
  const fields = splitEscaped(text.slice(5), ";");
  const map = new Map<string, string>();
  for (const field of fields) {
    const i = field.indexOf(":");
    if (i > 0) map.set(field.slice(0, i), field.slice(i + 1));
  }
  const ssid = map.get("S");
  if (!ssid) return null;
  const t = map.get("T");
  const security = t === "WEP" ? "WEP" : t === "nopass" ? "nopass" : "WPA";
  return { type: "wifi", ssid, password: map.get("P") ?? "", security, hidden: map.get("H") === "true" };
}

/** One pass, so an escaped backslash followed by "n" stays a backslash and an "n". */
const unescapeVcard = (value: string) => value.replace(/\\([\\,;nN])/g, (_, ch: string) => (ch === "n" || ch === "N" ? "\n" : ch));

/** Splits a vCard structured value on unescaped `;`, keeping escapes for unescapeVcard. */
function splitVcard(value: string): string[] {
  const out: string[] = [];
  let current = "";
  for (let i = 0; i < value.length; i++) {
    if (value[i] === "\\" && i + 1 < value.length) {
      current += value[i] + value[i + 1];
      i++;
    } else if (value[i] === ";") {
      out.push(current);
      current = "";
    } else current += value[i];
  }
  out.push(current);
  return out;
}

function parseVcard(text: string): HostedContent | null {
  if (!/^BEGIN:VCARD/i.test(text)) return null;
  const view = { firstName: "", lastName: "", company: "", phone: "", email: "", website: "" };
  for (const line of text.split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).split(";")[0].toUpperCase();
    const value = line.slice(i + 1);
    if (key === "N") {
      const [last = "", first = ""] = splitVcard(value);
      view.lastName = unescapeVcard(last).replace(/\n/g, " ");
      view.firstName = unescapeVcard(first).replace(/\n/g, " ");
    } else if (key === "ORG") view.company = unescapeVcard(value);
    else if (key === "TEL") view.phone = value;
    else if (key === "EMAIL") view.email = unescapeVcard(value);
    else if (key === "URL") view.website = unescapeVcard(value);
  }
  return { type: "vcard", ...view, vcard: text };
}

function parseMailto(text: string): HostedContent | null {
  if (!text.startsWith("mailto:")) return null;
  const [address, query = ""] = text.slice(7).split("?");
  const params = new URLSearchParams(query.replace(/\+/g, "%2B"));
  return {
    type: "email",
    // The builder never encodes the address, so it is shown exactly as stored.
    to: address,
    subject: params.get("subject") ?? "",
    body: params.get("body") ?? "",
    href: text,
  };
}

function parseSms(text: string): HostedContent | null {
  const match = /^SMSTO:([+\d]+)(?::([\s\S]*))?$/.exec(text);
  if (!match) return null;
  const message = match[2] ?? "";
  return {
    type: "sms",
    phone: match[1],
    message,
    href: `sms:${match[1]}${message ? `?&body=${encodeURIComponent(message)}` : ""}`,
  };
}

const HTTPS = /^https:\/\//;

/**
 * What the hosted page shows for a code, or null when the stored text does not fit its type.
 * Never throws: a bad stored value must not break the scan page or the dashboard.
 */
export function hostedContentFor(contentType: ContentType, destination: string | null): HostedContent | null {
  try {
    return parseHosted(contentType, destination);
  } catch {
    return null;
  }
}

function parseHosted(contentType: ContentType, destination: string | null): HostedContent | null {
  if (!destination) return null;
  switch (contentType) {
    case "text":
      return { type: "text", text: destination };
    case "wifi":
      return parseWifi(destination);
    case "vcard":
      return parseVcard(destination);
    case "email":
      return parseMailto(destination);
    case "phone": {
      const match = /^tel:(\+?\d{3,15})$/.exec(destination);
      return match ? { type: "phone", phone: match[1], href: destination } : null;
    }
    case "sms":
      return parseSms(destination);
    case "whatsapp":
      return destination.startsWith("https://wa.me/") ? { type: "whatsapp", href: destination } : null;
    case "location":
      return destination.startsWith("https://www.google.com/maps/") && HTTPS.test(destination)
        ? { type: "location", href: destination }
        : null;
    default:
      return null;
  }
}

/** Destination-backed hosted types (ADR 0012). A page uses its own content store (ADR 0018). */
export const HOSTED_TYPES = ["text", "wifi", "vcard", "email", "phone", "sms", "whatsapp", "location"] as const;
export type HostedType = (typeof HOSTED_TYPES)[number];
export const isHostedType = (value: unknown): value is HostedType =>
  typeof value === "string" && (HOSTED_TYPES as readonly string[]).includes(value);

/** Largest stored content (the destination column holds 2048 characters). */
export const MAX_CONTENT_LENGTH = 2048;
