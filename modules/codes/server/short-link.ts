import "server-only";
import { optionalEnv } from "@/modules/core/server";
import { shortLinkQrText, shortLinkUrl } from "../domain/short-link.ts";

/**
 * Base of the printed address. Production sets SHORT_LINK_BASE=https://ltqr.net.
 * Without it (previews) codes point at `<site>/qr`, served by app/qr/[slug].
 */
export function shortLinkBase(siteOrigin: string): string {
  return optionalEnv("SHORT_LINK_BASE") ?? `${siteOrigin.replace(/\/+$/, "")}/qr`;
}

export const isShortLinkBaseConfigured = () => Boolean(optionalEnv("SHORT_LINK_BASE"));

/** What decides a code's address: its slug and, if set, the customer's own domain (ADR 0015). */
export type LinkedCode = { slug: string; linkHost: string | null };

export function shortLinkFor(siteOrigin: string, code: LinkedCode): string {
  return shortLinkUrl(code.linkHost ? `https://${code.linkHost}` : shortLinkBase(siteOrigin), code.slug);
}

/** The printed short link and the text to encode in its QR picture. */
export function shortLinkPartsFor(siteOrigin: string, code: LinkedCode): { link: string; qrText: string } {
  const link = shortLinkFor(siteOrigin, code);
  return { link, qrText: shortLinkQrText(link, Boolean(code.linkHost) || isShortLinkBaseConfigured()) };
}
