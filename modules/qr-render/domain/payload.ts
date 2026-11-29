/**
 * Text that a free static QR code holds. The phone reads this text directly,
 * so a static code can never be edited after printing.
 */

export type WifiSecurity = "WPA" | "WEP" | "nopass";

export interface WifiInput {
  ssid: string;
  password: string;
  security: WifiSecurity;
  hidden: boolean;
}

export interface ContactInput {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  website: string;
}

export interface WhatsAppInput {
  phone: string;
  message: string;
}

export type PayloadIssue =
  | "ssid-empty"
  | "password-empty"
  | "password-too-short"
  | "contact-empty"
  | "email-invalid"
  | "phone-invalid";

export type PayloadResult = { ok: true; text: string } | { ok: false; issue: PayloadIssue };

/** Wi-Fi: escape \ ; , : " with a backslash (ZXing / Android / iOS convention). */
function escapeWifi(value: string): string {
  return value.replace(/([\;,:"])/g, "\\$1");
}

export function buildWifiPayload(input: WifiInput): PayloadResult {
  const ssid = input.ssid.trim() ? input.ssid : "";
  if (!ssid) return { ok: false, issue: "ssid-empty" };
  if (input.security !== "nopass") {
    if (!input.password) return { ok: false, issue: "password-empty" };
    if (input.security === "WPA" && input.password.length < 8) {
      return { ok: false, issue: "password-too-short" };
    }
  }
  const parts = [`T:${input.security}`, `S:${escapeWifi(ssid)}`];
  if (input.security !== "nopass") parts.push(`P:${escapeWifi(input.password)}`);
  if (input.hidden) parts.push("H:true");
  return { ok: true, text: `WIFI:${parts.join(";")};;` };
}

/** vCard 3.0 text values: escape \ , ; and newlines. */
function escapeVcard(value: string): string {
  return value
    .trim()
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\;")
    .replace(/\r?\n/g, "\\n");
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Keeps a leading + and digits only. */
export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

export function buildContactPayload(input: ContactInput): PayloadResult {
  const first = input.firstName.trim();
  const last = input.lastName.trim();
  const company = input.company.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const website = input.website.trim();
  if (!first && !last && !company && !phone && !email) return { ok: false, issue: "contact-empty" };
  if (email && !EMAIL.test(email)) return { ok: false, issue: "email-invalid" };
  if (phone && normalizePhone(phone).replace("+", "").length < 5) {
    return { ok: false, issue: "phone-invalid" };
  }

  const fullName = [first, last].filter(Boolean).join(" ") || company;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVcard(last)};${escapeVcard(first)};;;`,
    `FN:${escapeVcard(fullName)}`,
  ];
  if (company) lines.push(`ORG:${escapeVcard(company)}`);
  if (phone) lines.push(`TEL;TYPE=CELL:${normalizePhone(phone)}`);
  if (email) lines.push(`EMAIL:${escapeVcard(email)}`);
  if (website) {
    const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
    lines.push(`URL:${escapeVcard(url)}`);
  }
  lines.push("END:VCARD");
  return { ok: true, text: lines.join("\r\n") };
}

/** wa.me wants the full international number, digits only, no + or leading zeros. */
export function buildWhatsAppPayload(input: WhatsAppInput): PayloadResult {
  const digits = normalizePhone(input.phone).replace("+", "").replace(/^00/, "");
  if (digits.length < 7 || digits.length > 15) return { ok: false, issue: "phone-invalid" };
  const message = input.message.trim();
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return { ok: true, text: `https://wa.me/${digits}${query}` };
}
