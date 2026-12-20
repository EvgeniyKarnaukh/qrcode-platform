import landing, { type LandingSlug } from "@/messages/landing";

/** Every landing page, in the order of the directory and the sitemap. */
export const LANDING_SLUGS = Object.keys(landing.en.pages) as LandingSlug[];

/** Landing pages sit at the site root, like /wifi-qr-code-generator (same URLs as the old site). */
export function landingPath(slug: LandingSlug): `/${string}` {
  return `/${slug}`;
}
