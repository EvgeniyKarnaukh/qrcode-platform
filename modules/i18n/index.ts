/**
 * i18n: languages, URL prefixes, message catalogs and formatting.
 * Pure: safe in Client Components, Server Actions and the Worker.
 * Reading the current page's language lives in ./server.ts.
 */
export type { Locale } from "./domain/locales.ts";
export { DEFAULT_LOCALE, href, isLocale, languageAlternates, localeFromAcceptLanguage, localizedAlternates, LOCALE_NAMES, LOCALES, PAGE_LOCALE_HEADER, relocalize, splitLocale } from "./domain/locales.ts";
export type { Catalog, Messages, Translation } from "./domain/messages.ts";
export { defineMessages } from "./domain/messages.ts";
export type { PluralForms } from "./domain/format.ts";
export { format, formatDate, formatParts, formatNumber, formatPrice, intlLocale, plural } from "./domain/format.ts";
