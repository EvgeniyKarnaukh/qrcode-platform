import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import * as nodeModule from "node:module";
import type { ResolveFnOutput, ResolveHookContext } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { buildDigest, lastFullWeek } from "./digest.ts";

// The pure email renderer uses public @/ entry points, as in the Next app.
const root = fileURLToPath(new URL("../../../", import.meta.url));
type Resolve = (specifier: string, context: ResolveHookContext) => ResolveFnOutput;
const { registerHooks } = nodeModule as typeof nodeModule & {
  registerHooks(hooks: { resolve: (specifier: string, context: ResolveHookContext, nextResolve: Resolve) => ResolveFnOutput }): void;
};
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = join(root, specifier.slice(2));
    const file = [base, base + ".ts", join(base, "index.ts")].find((candidate) =>
      candidate.endsWith(".ts") && existsSync(candidate));
    return nextResolve(file ? pathToFileURL(file).href : specifier, context);
  },
});
const { renderDigest } = await import("./digest-email.ts");
const { default: digestMessages } = await import("@/messages/weekly-digest");
const { default: emailMessages } = await import("@/messages/emails");
const language = async (locale: "en" | "uk") => ({ locale, copy: await digestMessages.load(locale), common: await emailMessages.load(locale) });
const english = await language("en");

const week = lastFullWeek(new Date("2026-11-30T08:00:00Z"));
const origin = "https://lifetimeqrcode.com/";
const userId = "00000000-0000-4000-8000-000000000001";
const token = "test-token";
const content = buildDigest([
  { name: "<Menu & drinks>", link: "https://ltqr.net/ABC1234", scans: 1234, previous: 1000 },
  { name: "Poster", link: "https://ltqr.net/DEF5678", scans: 2, previous: 3 },
  ...Array.from({ length: 9 }, (_, i) => ({ name: `Flyer ${i}`, link: `https://ltqr.net/FLYER0${i}`, scans: 1, previous: 0 })),
]);

test("weekly digest matches the branded HTML, plain text, subject and unsubscribe headers snapshot", () => {
  const email = renderDigest(content, week, origin, userId, token, "help@example.com", english);
  const snapshot = JSON.parse(readFileSync(new URL("./digest-email.snapshot.json", import.meta.url), "utf8"));
  assert.deepEqual(email, snapshot);
  assert.match(email.html, /&lt;Menu &amp; drinks&gt;/);
  assert.doesNotMatch(email.html, /<Menu & drinks>/);
  assert.match(email.html, /Lifetime QR Code/);
  assert.match(email.html, /Axion Web Studio Limited/);
  assert.match(email.html, /mailto:help@example.com/);
  assert.match(email.html, /You get this email because you own codes/);
  assert.doesNotMatch(email.html, /because of a purchase or sign-in/);
  assert.match(email.html, /and 1 more code/);
  assert.ok(email.html.includes(`href="https://lifetimeqrcode.com/digest/unsubscribe?u=${userId}&amp;t=${token}"`));
  assert.ok(email.text.includes(`Stop weekly emails: https://lifetimeqrcode.com/digest/unsubscribe?u=${userId}&t=${token}`));
  assert.deepEqual(email.headers, {
    "List-Unsubscribe": `<https://lifetimeqrcode.com/api/digest/unsubscribe?u=${userId}&t=${token}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  });
});

test("weekly digest handles singular counts and the absence of a previous week", () => {
  const email = renderDigest(buildDigest([{ name: "Menu", link: "https://ltqr.net/ABC1234", scans: 1, previous: 0 }]), week, origin, userId, token, "help@example.com", english);
  assert.equal(email.subject, "Your QR codes: 1 scan last week");
  assert.match(email.text, /1 scan\. No scans the week before\./);
  assert.doesNotMatch(email.html, /and 0 more/);
});

test("weekly digest speaks the reader's language and links to pages in it", async () => {
  const email = renderDigest(content, week, origin, userId, token, "help@example.com", await language("uk"));
  assert.match(email.subject, /^Ваші QR-коди: 1\s245 сканувань/);
  assert.match(email.html, /<html lang="uk">/);
  assert.match(email.text, /https:\/\/lifetimeqrcode\.com\/uk\/dashboard/);
  assert.match(email.text, /https:\/\/lifetimeqrcode\.com\/uk\/digest\/unsubscribe\?/);
  assert.doesNotMatch(email.text, /week|scans/);
});
