/**
 * Message catalogs. Each feature keeps its texts in messages/<namespace>/:
 *   en.ts     English, the source of truth (default export, plain object)
 *   index.ts  export default defineMessages(en, { de: () => import("./de.ts") })
 * A translation may be partial: any missing key falls back to English, key by key.
 */
import { DEFAULT_LOCALE, type Locale } from "./locales.ts";

/** Same shape as T, every key optional: what a translation file may contain. */
export type Translation<T> = T extends string
  ? string
  : T extends readonly unknown[]
    ? T
    : { [K in keyof T]?: Translation<T[K]> };

/** Widens string literals so translations can say something else. */
export type Messages<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Messages<U>[]
    : { readonly [K in keyof T]: Messages<T[K]> };

type Loader<T> = () => Promise<{ default: Translation<T> }>;

export interface Catalog<T> {
  readonly en: Messages<T>;
  load(locale: Locale): Promise<Messages<T>>;
}

export function defineMessages<const T extends object>(
  en: T,
  translations: Partial<Record<Exclude<Locale, typeof DEFAULT_LOCALE>, Loader<T>>> = {},
): Catalog<T> {
  const base = en as unknown as Messages<T>;
  return {
    en: base,
    async load(locale) {
      const loader = (translations as Partial<Record<Locale, Loader<T>>>)[locale];
      if (!loader) return base;
      const { default: partial } = await loader();
      return mergeFallback(base, partial) as Messages<T>;
    },
  };
}

/** Deep merge: objects merge key by key, strings and arrays from the translation replace English. */
export function mergeFallback(base: unknown, override: unknown): unknown {
  if (override === undefined || override === null) return base;
  if (typeof base !== "object" || base === null || Array.isArray(base)) {
    return typeof override === typeof base ? override : base;
  }
  if (typeof override !== "object" || Array.isArray(override)) return base;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(base)) {
    out[key] = mergeFallback(value, (override as Record<string, unknown>)[key]);
  }
  return out;
}
