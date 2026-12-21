import type { MetadataRoute } from "next";
import { href, languageAlternates, LOCALES } from "@/modules/i18n";
import { site } from "./_lib/site";
import { landingPath, LANDING_SLUGS } from "./_components/landing/slugs";

/**
 * Public pages for search engines. Add a page here when it ships;
 * private pages (dashboard, login, checkout results) stay out.
 */
const PAGES: { path: `/${string}`; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/create", priority: 0.9, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/codex", priority: 0.6, changeFrequency: "monthly" },
  { path: "/developers", priority: 0.5, changeFrequency: "monthly" },
  { path: "/support", priority: 0.5, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
  { path: "/refund-policy", priority: 0.3, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
  { path: "/dpa", priority: 0.2, changeFrequency: "monthly" },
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
  return entries.flatMap(({ path, priority, changeFrequency }) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([lang, href]) => [lang, `${site.url}${href}`]),
    );
    return LOCALES.map((locale) => ({ url: `${site.url}${href(locale, path)}`, priority, changeFrequency, alternates: { languages } }));
  });
}
