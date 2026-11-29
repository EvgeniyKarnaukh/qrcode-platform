import type { MetadataRoute } from "next";
import { site } from "./_lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/", "/dashboard", "/login", "/create/done", "/packs/done", "/qr/"],
    },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
