import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { intlLocale } from "./format.ts";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locales.ts";
import { isPluralForms } from "./messages.ts";

const messages = new URL("../../../messages/", import.meta.url);

function compare(base: unknown, translated: unknown, path: string, locale: Locale): void {
  if (typeof base === "string") {
    assert.equal(typeof translated, "string", path);
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    assert.deepEqual(placeholders(translated as string), placeholders(base), path);
    if ((path.endsWith(".kind") && !path.startsWith("page.")) || path.endsWith(".group")) assert.equal(translated, base, path);
    return;
  }
  if (base === null || typeof base !== "object") {
    assert.equal(translated, base, path);
    return;
  }
  assert.ok(translated && typeof translated === "object", path);
  assert.equal(Array.isArray(translated), Array.isArray(base), path);
  if (isPluralForms(base)) {
    comparePlural(base, translated as Record<string, unknown>, path, locale);
    return;
  }
  assert.deepEqual(Object.keys(translated).sort(), Object.keys(base).sort(), path);
  for (const [key, value] of Object.entries(base)) {
    compare(value, (translated as Record<string, unknown>)[key], `${path}.${key}`, locale);
  }
}

/** Categories that whole numbers up to 200 need: one/other in most languages, plus few/many in Slavic ones. */
function neededCategories(locale: Locale): string[] {
  const rules = new Intl.PluralRules(intlLocale(locale));
  return [...new Set(Array.from({ length: 200 }, (_, n) => rules.select(n)))];
}

/** A translation has every English form, plus every form its own language needs, and nothing else. */
function comparePlural(base: Record<string, string>, translated: Record<string, unknown>, path: string, locale: Locale): void {
  const expected = [...new Set([...Object.keys(base), ...neededCategories(locale)])].sort();
  assert.deepEqual(Object.keys(translated).sort(), expected, path);
  for (const key of expected) compare(base[key] ?? base.other, translated[key], `${path}.${key}`, locale);
}

for (const namespace of readdirSync(messages)) {
  test(`all registered languages cover ${namespace}`, async () => {
    const base = (await import(new URL(`${namespace}/${DEFAULT_LOCALE}.ts`, messages).href)).default;
    for (const locale of LOCALES) {
      if (locale === DEFAULT_LOCALE) continue;
      const translation = (await import(new URL(`${namespace}/${locale}.ts`, messages).href)).default;
      // C-29: admin is deliberately English-only, including its plural rules.
      // Test every loader with the same structural checks, plus exact English equality.
      const englishOnly = namespace === "admin" || namespace === "admin-invoices";
      compare(base, translation, `${namespace}.${locale}`, englishOnly ? DEFAULT_LOCALE : locale);
      if (englishOnly) assert.deepEqual(translation, base, `${namespace}.${locale} must re-export English`);
    }
  });
}
