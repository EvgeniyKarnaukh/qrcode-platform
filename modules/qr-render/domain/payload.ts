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
  | "phone-invalid"
  | "text-empty"
  | "email-empty"
  | "latitude-invalid"
  | "longitude-invalid";

export type PayloadResult = { ok: true; text: string } | { ok: false; issue: PayloadIssue };

/** Wi-Fi: escape \ ; , : " with a backslash (ZXing / Android / iOS convention). */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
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
    .replace(/;/g, "\\;")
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

export interface EmailInput {
  to: string;
  subject: string;
  body: string;
}

export interface SmsInput {
  phone: string;
  message: string;
}

export interface PhoneInput {
  phone: string;
}

export interface LocationInput {
  latitude: string;
  longitude: string;
}

/** Plain text: the phone shows it as is, no internet needed. */
export function buildTextPayload(text: string): PayloadResult {
  if (!text.trim()) return { ok: false, issue: "text-empty" };
  return { ok: true, text };
}

/** mailto: with RFC 6068 percent-encoding (spaces as %20, not +, so every mail app reads them). */
export function buildEmailPayload(input: EmailInput): PayloadResult {
  const to = input.to.trim();
  if (!to) return { ok: false, issue: "email-empty" };
  if (!EMAIL.test(to)) return { ok: false, issue: "email-invalid" };
  const params: string[] = [];
  const subject = input.subject.trim();
  const body = input.body.trim();
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`);
  return { ok: true, text: `mailto:${to}${params.length ? `?${params.join("&")}` : ""}` };
}

function phoneDigits(value: string): string | null {
  const normalized = normalizePhone(value);
  const digits = normalized.replace("+", "");
  return digits.length >= 3 && digits.length <= 15 ? normalized : null;
}

/** tel: opens the dialler with the number filled in. */
export function buildPhonePayload(input: PhoneInput): PayloadResult {
  const phone = phoneDigits(input.phone);
  if (!phone) return { ok: false, issue: "phone-invalid" };
  return { ok: true, text: `tel:${phone}` };
}

/**
 * SMSTO:number:message is read by the iOS and Android cameras and opens the
 * messages app with both filled in. Works without internet.
 */
export function buildSmsPayload(input: SmsInput): PayloadResult {
  const phone = phoneDigits(input.phone);
  if (!phone) return { ok: false, issue: "phone-invalid" };
  const message = input.message.trim();
  return { ok: true, text: message ? `SMSTO:${phone}:${message}` : `SMSTO:${phone}` };
}

function parseCoordinate(value: string, limit: number): number | null {
  const cleaned = value.trim().replace(",", ".");
  if (!/^[-+]?\d{1,3}(\.\d+)?$/.test(cleaned)) return null;
  const number = Number(cleaned);
  return Math.abs(number) <= limit ? number : null;
}

/** Rounds to 6 decimals (about 10 cm) so the code stays small. */
function formatCoordinate(value: number): string {
  return String(Math.round(value * 1e6) / 1e6);
}

/**
 * Accepts "53.3498, -6.2603" in one field (as copied from Google Maps) or two fields.
 * Returns the two numbers or the issue with them.
 */
export function parseLocation(input: LocationInput):
  | { ok: true; latitude: number; longitude: number }
  | { ok: false; issue: PayloadIssue } {
  let { latitude, longitude } = input;
  if (!longitude.trim()) {
    const pair = latitude.split(/[,;\s]+/).filter(Boolean);
    if (pair.length === 2) [latitude, longitude] = pair;
  }
  const lat = parseCoordinate(latitude, 90);
  if (lat === null) return { ok: false, issue: "latitude-invalid" };
  const lng = parseCoordinate(longitude, 180);
  if (lng === null) return { ok: false, issue: "longitude-invalid" };
  return { ok: true, latitude: lat, longitude: lng };
}

/**
 * A Google Maps link, not geo:. iPhone cameras ignore geo: codes; this link
 * opens Google Maps or the browser on every phone, and Apple Maps can open it too.
 */
export function buildLocationPayload(input: LocationInput): PayloadResult {
  const parsed = parseLocation(input);
  if (!parsed.ok) return parsed;
  const query = `${formatCoordinate(parsed.latitude)},${formatCoordinate(parsed.longitude)}`;
  return { ok: true, text: `https://www.google.com/maps/search/?api=1&query=${query}` };
}
