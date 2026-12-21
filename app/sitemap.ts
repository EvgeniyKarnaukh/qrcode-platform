import type { MetadataRoute } from "next";
import { sitemapEntries } from "./_lib/seo.ts";

/** Only canonical public pages, with reciprocal language alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries();
}
