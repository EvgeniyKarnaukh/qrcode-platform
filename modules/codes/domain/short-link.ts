/**
 * The address printed inside a permanent QR code. It can never change after
 * printing, so production must use the short domain (https://ltqr.net/<slug>).
 * Previews fall back to `<site>/qr/<slug>`, which the app serves itself.
 */
export function shortLinkUrl(base: string, slug: string): string {
  return `${base.replace(/\/+$/, "")}/${slug}`;
}
