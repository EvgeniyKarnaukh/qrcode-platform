import { test } from "node:test";
import assert from "node:assert/strict";
import { handleRequest, type Env } from "./index.ts";

test("the paused page speaks the language of the phone and stays a 410", async () => {
  const record = {
    v: 1, codeId: "6f1c2a8e-3b4d-4c5e-9f60-718293a4b5c6", ownerId: "u1", status: "blocked", contentType: "url",
    destination: "https://example.com/menu", updatedAt: "2026-11-28T00:00:00.000Z",
  };
  const env = { CODES: { get: async () => record }, SCANS: { send: async () => {} }, ORIGIN_URL: "https://origin.test" } as unknown as Env;
  const ctx = { waitUntil: () => {}, passThroughOnException: () => {} } as unknown as ExecutionContext;
  for (const [header, lang, text] of [["uk-UA,uk;q=0.9", "uk", "Цей QR-код призупинено"], ["ja", "en", "This QR code is paused"]]) {
    const res = await handleRequest(new Request("https://qr.test/qr/menu-2026", { headers: { "Accept-Language": header } }), env, ctx);
    assert.equal(res.status, 410);
    const html = await res.text();
    assert.ok(html.includes(`<html lang="${lang}">`) && html.includes(text), lang);
  }
});
