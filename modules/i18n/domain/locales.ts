/**
 * Which languages the site speaks and how they appear in URLs.
 * English is the default and has no prefix (/create); every other language does (/de/create).
 * To add a language: put it in LOCALES, add its files under messages/<namespace>/, and it goes live.
 */
export const LOCALES = ["en", "de", "fr", "es", "it", "pt", "nl", "pl", "uk", "tr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
/** Request header proxy.ts sets with the page language, for server actions. */
export const PAGE_LOCALE_HEADER = "x-page-locale";

/** Names shown in the language switcher, in their own language. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", de: "Deutsch", fr: "Français", es: "Español", it: "Italiano", pt: "Português", nl: "Nederlands", pl: "Polski", uk: "Українська", tr: "Türkçe" };

export function isLocale(value: string | undefined | null): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** The visitor's best language from an Accept-Language header ("uk-UA,uk;q=0.9,en;q=0.8"), else English. */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale {
  const wanted = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find(Boolean);
      return { locale: tag.split("-")[0], q: q === undefined ? 1 : Number(q) };
    })
    .filter((part) => part.q > 0)
    .sort((a, b) => b.q - a.q);
  return wanted.map((part) => part.locale).find(isLocale) ?? DEFAULT_LOCALE;
}

/** A site path for this language: href("de", "/create") is "/de/create", English stays "/create". */
export function href(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Splits "/de/create" into { locale: "de", path: "/create" }. A path without a known prefix is English. */
export function splitLocale(pathname: string): { locale: Locale; path: string; prefixed: boolean } {
  const first = pathname.split("/")[1];
  if (isLocale(first)) {
    const rest = pathname.slice(first.length + 1);
    return { locale: first, path: rest === "" ? "/" : rest, prefixed: true };
  }
  return { locale: DEFAULT_LOCALE, path: pathname, prefixed: false };
}

/** The same page in another language: relocalize("uk", "/dashboard?x=1") is "/uk/dashboard?x=1". */
export function relocalize(locale: Locale, target: string): string {
  const at = target.search(/[?#]/);
  const pathname = at < 0 ? target : target.slice(0, at);
  return href(locale, splitLocale(pathname).path) + (at < 0 ? "" : target.slice(at));
}

/** hreflang map for page metadata: every language version of a path, plus x-default. */
export function languageAlternates(path: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const locale of LOCALES) map[locale] = href(locale, path);
  map["x-default"] = href(DEFAULT_LOCALE, path);
  return map;
}

/** Canonical and language links for a page in the current locale. */
export function localizedAlternates(locale: Locale, path: string) {
  return { canonical: href(locale, path), languages: languageAlternates(path) };
}
