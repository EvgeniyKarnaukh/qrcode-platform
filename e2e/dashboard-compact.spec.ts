import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { localDb, openDashboardCard, openDashboardSearch, signInBuyer, uniqueEmail } from "./helpers";

const overflowFree = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await overflowFree(page);
  const reference = `docs/agents/specs/C-22/screens/${name}.png`;
  if (existsSync(reference)) await test.info().attach(`${name}-reference`, { path: reference, contentType: "image/png" });
  await test.info().attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
}

test("compact My codes: phone disclosures, desktop layout, actions and reference states", async ({ page, context, browser }, info) => {
  test.slow();
  const db = localDb();
  const mobile = info.project.name === "mobile";
  const width = mobile ? 360 : 1280;
  const email = uniqueEmail("compact");
  const user = await db.auth.admin.createUser({ email, email_confirm: true });
  expect(user.error).toBeNull();
  const ownerId = user.data.user!.id;
  const token = ownerId.replaceAll("-", "");
  const host = `go.c${token.slice(0, 10)}.example.com`;
  const sub = await db.from("subscriptions").insert({
    user_id: ownerId, plan: "business", period: "yearly", status: "active",
    stripe_customer_id: `cus_${token}`, stripe_subscription_id: `sub_${token}`,
    current_period_start: new Date().toISOString(), current_period_end: new Date(Date.now() + 365 * 86400000).toISOString(),
  }).select("id").single();
  expect(sub.error).toBeNull();
  const invoice = await db.from("subscription_invoices").insert({
    subscription_id: sub.data!.id, user_id: ownerId, stripe_invoice_id: `in_${token}`, plan: "business", period: "yearly",
    codes_included: 24, currency: "eur", livemode: false,
  }).select("id").single();
  expect(invoice.error).toBeNull();
  expect((await db.from("credit_ledger").insert({
    user_id: ownerId, subscription_invoice_id: invoice.data!.id, reason: "subscription_included", delta: 24,
  })).error).toBeNull();
  expect((await db.from("custom_domains").insert({ account_id: ownerId, hostname: host, token: token.slice(0, 16), status: "active" })).error).toBeNull();
  const seed = await db.from("codes").insert([
    { name: "Table menu", destination: "https://yourcafe.com/menu" },
    { name: "Spring flyer", destination: "https://yourcafe.com/spring-offer" },
    { name: "Window sign", destination: "https://yourcafe.com/book-a-table" },
  ].map(({ name, destination }, index) => ({
    owner_id: ownerId, slug: `c${token.slice(index * 8, index * 8 + 8)}`, name, destination,
    status: "active", paid_at: new Date().toISOString(), created_at: new Date(Date.now() - index * 1000).toISOString(),
    link_host: host,
  }))).select("id, slug, name");
  expect(seed.error).toBeNull();
  const codes = seed.data!;
  const menu = codes.find(c => c.name === "Table menu")!;
  expect((await db.from("scan_daily").insert(codes.map(c => ({
    code_id: c.id, day: new Date().toISOString().slice(0, 10), country: "IE", device: "mobile", os: "ios",
    scans: c.name === "Table menu" ? 128 : c.name === "Spring flyer" ? 41 : 9,
  })))).error).toBeNull();
  // Local fixture, matching the mockup's folder selector.
  expect((await db.from("code_labels").insert({ owner_id: ownerId, kind: "folder", name: "Cafe" })).error).toBeNull();
  await signInBuyer(context, email);
  await page.setViewportSize({ width, height: 800 });
  await page.goto("/dashboard");
  await expect(page.getByTestId("code-card")).toHaveCount(3);
  await expect(page.getByTestId("code-card").first()).toBeVisible();
  const cookie = page.getByTestId("cookie-reject");
  await expect(cookie).toBeVisible();
  await cookie.click();
  const cards = page.getByTestId("code-card");
  const card = cards.filter({ has: page.getByTestId(`code-details-${menu.id}`) });
  const toggle = card.getByTestId("code-toggle");
  const search = page.getByTestId("search-toggle");
  const searchInput = page.getByTestId("code-search");
  if (mobile) {
    for (const item of await cards.all()) {
      await expect(item.getByTestId("code-toggle")).toHaveAttribute("aria-expanded", "false");
      await expect(item.getByTestId("download-png")).toBeHidden();
      await expect(item.getByTestId("download-svg")).toBeHidden();
      expect((await item.boundingBox())!.height).toBeLessThanOrEqual(110);
    }
    await expect(search).toHaveAttribute("aria-expanded", "false");
    await expect(searchInput).toBeHidden();
    await capture(page, "360-1-closed-three-codes");
    await page.setViewportSize({ width: 393, height: 800 });
    await capture(page, "393-1-closed-three-codes");
    await page.setViewportSize({ width, height: 800 });
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const other = cards.filter({ has: page.getByTestId(`code-details-${codes.find(c => c.id !== menu.id)!.id}`) });
    await other.getByTestId("code-toggle").tap();
    await expect(other.getByTestId("download-png")).toBeVisible();
    await expect(card.getByTestId("download-png")).toBeVisible();
    expect((await card.getByTestId("compact-qr").boundingBox())!.width).toBeGreaterThanOrEqual(270);
  } else {
    await expect(toggle).toBeHidden();
    await expect(search).toBeHidden();
    await expect(searchInput).toBeVisible();
    for (const item of await cards.all()) {
      await expect(item.getByTestId("download-png")).toBeVisible();
      await expect(item.getByTestId("download-svg")).toBeVisible();
      expect((await item.getByTestId("compact-qr").boundingBox())!.width).toBe(180);
    }
    await capture(page, "1280-1-three-codes");
  }
  await expect(card.getByTestId("download-svg")).toBeVisible();
  for (const format of ["png", "svg"]) {
    const [download] = await Promise.all([page.waitForEvent("download"), card.getByTestId(`download-${format}`).click()]);
    expect(download.suggestedFilename()).toBe(`qr-${menu.slug}.${format}`);
  }
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await card.getByTestId("copy-short-link").click();
  await expect(card.getByTestId("copy-short-link")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`https://${host}/${menu.slug}`);
  await openDashboardSearch(page);
  await searchInput.fill("Table menu");
  await expect(page.getByTestId("code-results")).toHaveAttribute("data-count", "1");
  await expect(searchInput).toBeVisible();
  if (mobile) await expect(search).toHaveAttribute("aria-expanded", "true");
  await page.reload();
  await expect(searchInput).toHaveValue("Table menu");
  await expect(searchInput).toBeVisible();
  await page.getByTestId("clear-filters").click();
  await expect(cards).toHaveCount(3);
  await openDashboardCard(card);
  await card.getByTestId("edit-code").click();
  await card.getByTestId("code-destination").fill("https://yourcafe.com/new-menu");
  if (mobile) {
    await toggle.click();
    await toggle.click();
    await expect(card.getByTestId("code-destination")).toHaveValue("https://yourcafe.com/new-menu");
  }
  await card.getByTestId("save-code").click();
  await expect(card.getByTestId("save-status")).toHaveAttribute("data-state", "saved");
  await expect(card).toContainText("https://yourcafe.com/new-menu");
  if (mobile) await expect(toggle).toHaveAttribute("aria-expanded", "true");
  // Hash navigation from a fresh page and within the current page.
  await page.goto("/dashboard#your-data");
  await expect(page.getByTestId("export-scans-csv")).toBeVisible();
  await page.getByTestId("your-data-toggle").click();
  await expect(page.getByTestId("export-scans-csv")).toBeHidden();
  await page.evaluate(() => { location.hash = ""; });
  await page.evaluate(() => { location.hash = "your-data"; });
  await expect(page.getByTestId("export-scans-csv")).toBeVisible();

  // Capture the one-code states with the original fixture destination.
  expect((await db.from("codes").update({ destination: "https://yourcafe.com/menu" }).eq("id", menu.id)).error).toBeNull();
  expect((await db.from("codes").delete().in("id", codes.filter(c => c.id !== menu.id).map(c => c.id))).error).toBeNull();
  for (const w of mobile ? [360, 393] : [1280]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/dashboard");
    await page.reload();
    await expect(cards).toHaveCount(1);
    await expect(cards).toBeVisible();
    await capture(page, `${w}-2-${mobile ? "closed-one-code" : "one-code"}`);
    await openDashboardCard(card);
    await capture(page, `${w}-3-code-open`);
    for (const id of ["print-sizes", "organize-code", "code-address-toggle", "transfer-code"]) await card.getByTestId(id).click();
    await capture(page, `${w}-4-code-open-all-rows`);
    if (mobile) await toggle.click();
    await openDashboardSearch(page);
    await capture(page, `${w}-5-search-open`);
    if (mobile) await search.click();
    await page.getByTestId("manage-labels").click();
    await capture(page, `${w}-6-folders-open`);
    await page.getByTestId("manage-labels").click();
    await page.getByTestId("your-data-toggle").click();
    await capture(page, `${w}-7-your-data-open`);
  }
  for (const lang of ["de", "uk"]) {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`/${lang}/dashboard`);
    await expect(cards).toHaveCount(1);
    await expect(cards).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await capture(page, `360-${lang}-closed`);
    await openDashboardCard(card);
    await capture(page, `360-${lang}-open`);
  }

  // A real joined viewer can read and download, but no edit controls are rendered.
  const viewerEmail = uniqueEmail("compact-viewer");
  const viewerUser = await db.auth.admin.createUser({ email: viewerEmail, email_confirm: true });
  expect(viewerUser.error).toBeNull();
  expect((await db.from("team_members").insert({
    account_id: ownerId, user_id: viewerUser.data.user!.id, email: viewerEmail, role: "viewer", accepted_at: new Date().toISOString(),
  })).error).toBeNull();
  const viewerContext = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width: 360, height: 800 } });
  try {
    await signInBuyer(viewerContext, viewerEmail);
    const viewer = await viewerContext.newPage();
    await viewer.goto("/dashboard");
    await viewer.getByTestId("account-switcher").selectOption(ownerId);
    await viewer.getByTestId("switch-account").click();
    const shared = viewer.getByTestId("code-card");
    await openDashboardCard(shared);
    await expect(shared.getByTestId("download-png")).toBeVisible();
    for (const id of ["edit-code", "design-code", "archive-code", "transfer-code", "assign-labels", "code-address"]) {
      await expect(shared.getByTestId(id)).toHaveCount(0);
    }
    await expect(viewer.getByTestId("manage-labels")).toHaveCount(0);
    await overflowFree(viewer);
  } finally { await viewerContext.close(); }
});
