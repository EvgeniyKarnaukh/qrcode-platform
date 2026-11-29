import type { MetadataRoute } from "next";
import { site } from "./_lib/site";
import { landingPath, LANDING_SLUGS } from "./_components/landing/slugs";

/**
 * Public pages for search engines. Add a page here when it ships;
 * private pages (dashboard, login, checkout results) stay out.
 */
const PAGES: { path: `/${string}`; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/create", priority: 0.9, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = [
    ...PAGES,
    ...LANDING_SLUGS.map((slug) => ({
      path: landingPath(slug),
      priority: slug.endsWith("-generator") || slug === "dynamic-qr-code" ? 0.8 : 0.7,
      changeFrequency: "monthly" as const,
    })),
  ];
  return entries.map(({ path, priority, changeFrequency }) => {
    const url = `${site.url}${path === "/" ? "/" : path}`;
    // hreflang: English only until the i18n module adds locales.
    return { url, priority, changeFrequency, alternates: { languages: { en: url, "x-default": url } } };
  });
}
