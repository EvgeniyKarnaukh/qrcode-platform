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

export function shortLinkFor(siteOrigin: string, slug: string): string {
  return shortLinkUrl(shortLinkBase(siteOrigin), slug);
}

/** The printed short link and the text to encode in its QR picture. */
export function shortLinkPartsFor(siteOrigin: string, slug: string): { link: string; qrText: string } {
  const link = shortLinkFor(siteOrigin, slug);
  return { link, qrText: shortLinkQrText(link, isShortLinkBaseConfigured()) };
}
