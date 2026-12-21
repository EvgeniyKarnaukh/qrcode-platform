import type { MetadataRoute } from "next";
import { site } from "./_lib/site.ts";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Allow crawlers to read noindex on login, report, checkout and other private
      // pages. Machine endpoints and redirects are not public indexable pages.
      disallow: ["/api/", "/auth/", "/qr/"],
    },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
