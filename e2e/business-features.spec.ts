import { openSubscriptionSheet } from "./helpers";
import { expect, test, type BrowserContext, type Locator } from "@playwright/test";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { openDashboardCard, openSheet, uniqueEmail } from "./helpers";

async function signIn(context: BrowserContext, email: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  // A magic link only works for an existing user; the free buyer has no checkout that creates one.
  const created = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (created.error && !/already/i.test(created.error.message)) throw created.error;
  const result = await admin.auth.admin.generateLink({ type: "magiclink", email });
  expect(result.error).toBeNull();
  if (!result.data.user || !result.data.properties) throw new Error("local magic link missing");
  const ownerId = result.data.user.id;
  const cookies = new Map<string, { name: string; value: string; options: CookieOptions }>();
  const supabase = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => [...cookies.values()],
      setAll: (list) => { for (const cookie of list) cookies.set(cookie.name, cookie); },
    },
  });
  const verified = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: result.data.properties.hashed_token });
  expect(verified.error).toBeNull();
  await context.addCookies([...cookies.values()].filter(cookie => cookie.value).map(({ name, value }) => ({ name, value, url: "http://localhost:3000" })));
  const slug = `kit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const seeded = await admin.from("codes").insert({
    owner_id: ownerId, slug, name: "Menu", destination: "https://example.com/menu",
    status: "active", paid_at: new Date().toISOString(),
    style: { v: 1, modules: "dots", corners: "circle", foreground: "#0F7B5F", background: "#FFFFFF", logo: null, frame: null },
  }).select("id, slug").single();
  expect(seeded.error).toBeNull();
  return { admin, ownerId, id: seeded.data!.id as string, slug };
}

/** Opens the design editor of one code card by its visible label, and waits for the brand kit part to load. */
async function openDesign(card: Locator, ready: string) {
  await card.getByTestId("design-code").click();
  try {
    await expect(card.getByTestId(ready)).toBeVisible({ timeout: 15_000 });
  } catch (error) {
    console.log(`[business-features] design editor without ${ready}:\n${await card.innerText()}`);
    throw error;
  }
}

test("Business can create, apply and manage a kit, compare scans and export history", async ({ page, context }, info) => {
  test.slow();
  const email = uniqueEmail(`business-kit-${info.project.name}`);
  // The same local fake Stripe checkout used in C-08.
  await page.goto("/pricing");
  await openSubscriptionSheet(page, "business");
  await page.getByTestId("subscription-consent-business").check();
  await page.getByTestId("subscribe-business").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toHaveAttribute("data-plan", "business");
  const { admin, id, ownerId, slug } = await signIn(context, email);

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/dashboard/brand-kits");
  await expect(page.getByTestId("brand-kit-usage")).toContainText("0 of 3");
  await page.getByTestId("brand-kit-new").click();
  await page.getByTestId("brand-kit-name").fill("Cafe menu");
  await page.getByTestId("brand-kit-create").click();
  await expect(page.getByTestId("brand-kit-title")).toHaveText("Cafe menu");
  await expect(page.getByTestId("brand-kit-usage")).toContainText("1 of 3");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await openSheet(page.getByTestId("brand-kit-open"), page.getByTestId("brand-kit-sheet"));
  await openSheet(page.getByTestId("brand-kit-open-rename"), page.getByTestId("brand-kit-rename-sheet"));
  await page.getByTestId("brand-kit-rename-name").fill("Cafe classic");
  await page.getByTestId("brand-kit-rename").click();
  await expect(page.getByTestId("brand-kit-title")).toHaveText("Cafe classic");

  await page.goto("/dashboard");
  const card = page.getByTestId(`code-details-${id}`);
  await openDashboardCard(card);
  await openDesign(card, "brand-kit-select");
  await card.getByTestId("brand-kit-apply").click();
  await expect(card.getByTestId("brand-kit-applied")).toContainText("Brand kit applied");
  const code = await admin.from("codes").select("style, status, destination, owner_id").eq("id", id).single();
  expect(code.error).toBeNull();
  // "Cafe classic" was made from the editor's default design, and the default design is stored as null.
  expect(code.data).toMatchObject({ style: null, status: "active", destination: "https://example.com/menu", owner_id: ownerId });

  await card.getByTestId("brand-kit-save-name").fill("From code");
  await card.getByTestId("brand-kit-save").click();
  await expect(card.getByTestId("brand-kit-select")).toContainText("From code");

  // Exercise the atomic service-only insert boundary with parallel final slots.
  const row = await admin.from("brand_kits").select("style").eq("account_id", ownerId).limit(1).single();
  expect(row.error).toBeNull();
  const attempts = await Promise.all([0, 1, 2].map(n => admin.rpc("create_brand_kit", {
    p_account: ownerId, p_name: `Concurrent ${n}`, p_style: row.data!.style, p_limit: 3,
  })));
  expect(attempts.every(r => !r.error)).toBe(true);
  expect(attempts.filter(r => r.data !== null)).toHaveLength(1);
  await page.goto("/dashboard/brand-kits");
  await expect(page.getByTestId("brand-kit-usage")).toContainText("3 of 3");
  await expect(page.getByTestId("brand-kit-limit")).toBeVisible();
  await openSheet(page.getByTestId("brand-kit-open").first(), page.getByTestId("brand-kit-sheet"));
  await openSheet(page.getByTestId("brand-kit-delete"), page.getByTestId("brand-kit-delete-question"));
  // One tap only asks; nothing is deleted before the yes.
  await page.getByTestId("brand-kit-delete-keep").click();
  await expect(page.getByTestId("brand-kit-usage")).toContainText("3 of 3");
  await openSheet(page.getByTestId("brand-kit-open").first(), page.getByTestId("brand-kit-sheet"));
  await openSheet(page.getByTestId("brand-kit-delete"), page.getByTestId("brand-kit-delete-question"));
  await page.getByTestId("brand-kit-delete-yes").click();
  await expect(page.getByTestId("brand-kit-usage")).toContainText("2 of 3");

  const today = new Date().toISOString().slice(0, 10);
  const old = "2024-01-01";
  const scans = await admin.from("scan_daily").insert([
    { code_id: id, day: today, country: "IE", device: "mobile", os: "ios", scans: 4 },
    { code_id: id, day: today, country: "IE", device: "desktop", os: "other", scans: 2 },
    { code_id: id, day: old, country: "IE", device: "mobile", os: "ios", scans: 7 },
  ]);
  expect(scans.error).toBeNull();
  await page.goto(`/dashboard/scans/${id}?days=365`);
  await expect(page.getByTestId("scans-comparison")).toBeVisible();
  await page.getByTestId("scans-menu").click();
  await expect(page.getByTestId("scans-daily-csv")).toHaveAttribute("href", `/dashboard/scans/${id}/daily-csv?days=365`);
  const daily = await context.request.get(`/dashboard/scans/${id}/daily-csv?days=365`);
  expect(daily.ok()).toBe(true);
  expect(await daily.text()).toContain(`${today},6`);
  const exported = await context.request.get("/dashboard/export-data?format=json");
  expect(exported.ok()).toBe(true);
  expect((await exported.json()).scans).toEqual(expect.arrayContaining([
    expect.objectContaining({ code: slug, day: today, scans: 6 }),
    expect.objectContaining({ code: slug, day: old, scans: 7 }),
  ]));
  const csv = await context.request.get("/dashboard/export-data?format=scans-csv");
  expect(csv.ok()).toBe(true);
  expect(await csv.text()).toContain(`,${old},7`);
});

test("free buyer keeps styling, regular periods and exports but sees plan notes", async ({ page, context }, info) => {
  const { id } = await signIn(context, uniqueEmail(`free-kit-${info.project.name}`));
  await page.goto("/dashboard/brand-kits");
  await expect(page.getByTestId("brand-kits-note")).toBeVisible();
  await expect(page.getByTestId("brand-kit-create-form")).toHaveCount(0);
  await page.goto("/dashboard");
  const card = page.getByTestId(`code-details-${id}`);
  await openDashboardCard(card);
  await openDesign(card, "brand-kits-note");
  await expect(card.getByTestId("brand-kit-save")).toHaveCount(0);
  await page.goto(`/dashboard/scans/${id}?days=365`);
  await expect(page.getByTestId("advanced-stats-note")).toBeVisible();
  await page.getByTestId("scans-menu").click();
  await expect(page.getByTestId("scans-daily-csv")).toHaveCount(0);
  const paidCsv = await context.request.get(`/dashboard/scans/${id}/daily-csv?days=365`);
  expect(paidCsv.status()).toBe(403);
  const history = await context.request.get("/dashboard/export-data?format=scans-csv");
  expect(history.status()).toBe(403);
  const json = await context.request.get("/dashboard/export-data?format=json");
  expect(json.ok()).toBe(true);
  expect(await json.json()).not.toHaveProperty("scans");
  expect((await context.request.get("/dashboard/export-data?format=csv")).ok()).toBe(true);
});
