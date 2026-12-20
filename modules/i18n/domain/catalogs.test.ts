import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { DEFAULT_LOCALE, LOCALES } from "./locales.ts";

const messages = new URL("../../../messages/", import.meta.url);

function compare(base: unknown, translated: unknown, path: string): void {
  if (typeof base === "string") {
    assert.equal(typeof translated, "string", path);
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    assert.deepEqual(placeholders(translated as string), placeholders(base), path);
    if (path.endsWith(".kind") || path.endsWith(".group")) assert.equal(translated, base, path);
    return;
  }
  if (base === null || typeof base !== "object") {
    assert.equal(translated, base, path);
    return;
  }
  assert.ok(translated && typeof translated === "object", path);
  assert.equal(Array.isArray(translated), Array.isArray(base), path);
  assert.deepEqual(Object.keys(translated).sort(), Object.keys(base).sort(), path);
  for (const [key, value] of Object.entries(base)) {
    compare(value, (translated as Record<string, unknown>)[key], `${path}.${key}`);
  }
}

for (const namespace of readdirSync(messages)) {
  test(`all registered languages cover ${namespace}`, async () => {
    const base = (await import(new URL(`${namespace}/${DEFAULT_LOCALE}.ts`, messages).href)).default;
    for (const locale of LOCALES) {
      if (locale === DEFAULT_LOCALE) continue;
      const translation = (await import(new URL(`${namespace}/${locale}.ts`, messages).href)).default;
      compare(base, translation, `${namespace}.${locale}`);
    }
  });
}
