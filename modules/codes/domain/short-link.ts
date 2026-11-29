/**
 * The address printed inside a permanent QR code. It can never change after
 * printing, so production must use the short domain (https://ltqr.net/<slug>).
 * Previews fall back to `<site>/qr/<slug>`, which the app serves itself.
 */
export function shortLinkUrl(base: string, slug: string): string {
  return `${base.replace(/\/+$/, "")}/${slug}`;
}

/**
 * The text encoded in the QR picture. On the short domain the whole address is
 * upper-cased: QR alphanumeric mode packs A-Z, 0-9 and ":/.-" denser than bytes,
 * so the same code size fits a stronger error correction level. The Worker
 * lower-cases paths, so both spellings open the same code. Fallback links on
 * the main site stay as they are, because Next.js routes are case-sensitive.
 */
export function shortLinkQrText(link: string, onShortDomain: boolean): string {
  return onShortDomain ? link.toUpperCase() : link;
}
