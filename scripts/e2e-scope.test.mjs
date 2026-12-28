import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { BASELINE, LARGE, e2eScope } from "./e2e-scope.mjs";

test("money, sign-in, redirects, data and tooling always get the full suite", () => {
  for (const file of [
    "modules/billing/server.ts", "workers/redirect/src/index.ts", "supabase/migrations/1_x.sql",
    "app/qr/[slug]/route.ts", "app/api/stripe/webhook/route.ts", "app/[lang]/dashboard/actions.ts",
    "app/[lang]/dashboard/billing-actions.ts", "app/[lang]/pricing/page.tsx", "app/[lang]/login/page.tsx",
    "app/[lang]/create/create-form.tsx", "app/[lang]/dashboard/plan/frame.tsx", "app/[lang]/layout.tsx",
    "app/_components/consent/consent-panel.tsx", "messages/pricing/de.ts", "package.json", "pnpm-lock.yaml",
    "e2e/helpers.ts", "e2e/fake-stripe.mjs", ".github/workflows/e2e.yml", "scripts/e2e-scope.mjs", "proxy.ts",
  ]) assert.equal(e2eScope(["app/_components/home/art.tsx", file]), "full", file);
});

test("a drawing on the home page gets the home tests and the baseline", () => {
  const scope = e2eScope(["app/_components/home/art.tsx", "messages/home/en.ts", "messages/home/de.ts"]);
  assert.notEqual(scope, "full");
  assert.ok(scope.includes("e2e/new-look-home.spec.ts"));
  for (const spec of BASELINE) assert.ok(scope.includes(spec), spec);
  assert.ok(!scope.includes("e2e/permanent-code.spec.ts"));
});

test("a changed test file runs itself", () => {
  const scope = e2eScope(["app/_components/account/hills.tsx", "e2e/new-look-home.spec.ts"]);
  assert.ok(scope.includes("e2e/new-look-home.spec.ts"));
  assert.ok(scope.includes("e2e/new-look-codes.spec.ts"));
});

test("an unknown path, a large update, main, or the full-e2e label get the full suite", () => {
  assert.equal(e2eScope(["app/[lang]/brand-new-area/page.tsx"]), "full");
  assert.equal(e2eScope(Array.from({ length: LARGE + 1 }, (_, i) => `app/_components/home/f${i}.tsx`)), "full");
  assert.equal(e2eScope(["app/_components/home/art.tsx"], { event: "push" }), "full");
  assert.equal(e2eScope(["app/_components/home/art.tsx"], { labels: ["full-e2e"] }), "full");
  assert.equal(e2eScope([]), "full");
});

test("translations do not count toward a large update", () => {
  const files = ["app/_components/home/art.tsx", ...Array.from({ length: 40 }, (_, i) => `messages/home/l${i}.ts`)];
  assert.notEqual(e2eScope(files), "full");
});

test("a plan with many docs files gets only the baseline", () => {
  const files = ["docs/agents/BACKLOG.md", ...Array.from({ length: 40 }, (_, i) => `docs/agents/specs/C-99/f${i}.svg`)];
  assert.deepEqual(e2eScope(files), [...BASELINE].sort());
});

test("every test file the rule names exists", () => {
  const source = readFileSync(new URL("./e2e-scope.mjs", import.meta.url), "utf8");
  const names = new Set([...source.matchAll(/"([\w-]+)"/g)].map((m) => m[1]).filter((n) => /^(new-look|turtle|gs1|help|support|dashboard|agency|plan)/.test(n)));
  for (const name of names) assert.ok(existsSync(new URL(`../e2e/${name}.spec.ts`, import.meta.url)), name);
  for (const spec of BASELINE) assert.ok(existsSync(new URL(`../${spec}`, import.meta.url)), spec);
});
