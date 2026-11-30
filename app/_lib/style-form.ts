import { isDefaultStyle, parseQrStyle, type QrStyle } from "@/modules/qr-render";

/**
 * Reads the hidden "style" field of a form. Anything malformed falls back to
 * the default design, which is stored as null.
 */
export function styleFromForm(value: FormDataEntryValue | null): QrStyle | null {
  if (typeof value !== "string" || !value || value.length > 300_000) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(value);
  } catch {
    return null;
  }
  const style = parseQrStyle(raw);
  return isDefaultStyle(style) ? null : style;
}
