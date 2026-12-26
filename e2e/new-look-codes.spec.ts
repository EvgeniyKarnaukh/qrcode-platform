import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Request } from "@playwright/test";
import { localDb, openDashboardCard, openDashboardSearch, openFilters, openAccountMenu, closeDialog, openSheet, openCardRow, signInBuyer, uniqueEmail } from "./helpers";

const overflowFree = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await overflowFree(page);
  const violations = (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()).violations;
  expect(violations, name).toEqual([]);
  await test.info().attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
}

test("new look My codes, code detail, account and sheets", async ({ page, context, browser }, info) => {
  test.setTimeout(240_000);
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
  const row = cards.filter({ has: page.getByTestId("code-open") }).and(page.locator(`[data-code-id="${menu.id}"]`));
  const card = page.getByTestId(`code-details-${menu.id}`);
  const search = page.getByTestId("search-toggle");
  const searchInput = page.getByTestId("code-search");
  for (const item of await cards.all()) {
    await expect(item.getByTestId("code-open")).toBeVisible();
    await expect(item.getByTestId("download-png")).toHaveCount(0);
    await expect(item.getByTestId("download-svg")).toHaveCount(0);
    expect((await item.boundingBox())!.height).toBeLessThanOrEqual(110);
  }
  if (mobile) {
    await expect(search).toHaveAttribute("aria-expanded", "false");
    await expect(searchInput).toBeHidden();
  } else {
    await expect(search).toBeHidden();
    await expect(searchInput).toBeVisible();
  }
  await capture(page, `${width}-list`);
  if (mobile) {
    await page.setViewportSize({ width: 393, height: 800 });
    await capture(page, "393-list");
    await page.setViewportSize({ width, height: 800 });
  }
  await openSheet(page.getByTestId("new-code"), page.getByTestId("new-code-sheet"));
  await capture(page, `${width}-new-code`);
  await expect(page.getByTestId("new-one-code")).toHaveAttribute("href", "/create");
  await expect(page.getByTestId("make-account-codes")).toHaveAttribute("href", "/dashboard/bulk");
  await closeDialog(page, "new-code-sheet");
  await openAccountMenu(page);
  await expect(page.getByTestId("subscription-card")).toHaveAttribute("data-plan", "business");
  await capture(page, `${width}-account-menu`);
  await page.getByTestId("manage-labels").click();
  await capture(page, `${width}-folders`);
  await page.getByTestId("new-folder").click();
  await capture(page, `${width}-new-folder`);
  await closeDialog(page, "labels-sheet");

  await openDashboardSearch(page);
  await searchInput.fill("Table menu");
  await expect(page.getByTestId("code-results")).toHaveAttribute("data-count", "1");
  await expect(searchInput).toBeVisible();
  if (mobile) await expect(search).toHaveAttribute("aria-expanded", "true");
  await capture(page, `${width}-search`);
  await page.reload();
  await expect(searchInput).toHaveValue("Table menu");
  await expect(searchInput).toBeVisible();
  await openFilters(page);
  await capture(page, `${width}-filters`);
  await closeDialog(page, "filters-sheet");
  await row.getByTestId("code-open").press("Enter");
  await expect(card).toBeVisible();
  await expect(card.getByTestId("code-status")).toHaveText("Works");
  await capture(page, `${width}-code`);
  expect((await card.getByTestId("compact-qr").boundingBox())!.width).toBe(mobile ? 264 : 320);
  for (const format of ["png", "svg"]) {
    const [download] = await Promise.all([page.waitForEvent("download"), card.getByTestId(`download-${format}`).click()]);
    expect(download.suggestedFilename()).toBe(`qr-${menu.slug}.${format}`);
  }
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await card.getByTestId("copy-short-link").click();
  await expect(card.getByTestId("copy-short-link")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`https://${host}/${menu.slug}`);
  await card.getByTestId("edit-code").click();
  await card.getByTestId("code-destination").fill("https://yourcafe.com/new-menu");
  await capture(page, `${width}-edit`);
  await card.getByTestId("save-code").click();
  await expect(card.getByTestId("code-page-status")).toHaveAttribute("data-state", "saved");
  await expect(card).toContainText("https://yourcafe.com/new-menu");
  await expect(page.getByTestId("code-edit-sheet")).toBeHidden();
  await card.getByTestId("edit-code").press("Enter");
  await expect(card.getByTestId("code-destination")).toHaveValue("https://yourcafe.com/new-menu");
  await closeDialog(page, "code-edit-sheet");
  await openSheet(card.getByTestId("code-menu"), card.getByTestId("code-menu-panel"));
  await capture(page, `${width}-code-menu`);
  await closeDialog(page, "code-menu-panel");
  for (const [action, sheet] of [["print-sizes", "print"], ["organize-code", "labels"], ["code-address-toggle", "domain"], ["transfer-code", "transfer"]] as const) {
    await openCardRow(card, action);
    await capture(page, `${width}-code-${sheet}`);
    await closeDialog(page, `code-${sheet}-sheet`);
  }
  // The designer opens from what the page already has: no page is asked from the server, there or back.
  const pageLoads: string[] = [];
  const watch = (r: Request) => { if (r.method() === "GET" && r.url().includes(`/dashboard/codes/${menu.id}`)) pageLoads.push(r.url()); };
  page.on("request", watch);
  const backToCode = page.getByTestId(mobile ? "account-back" : "code-back");
  await card.getByTestId("design-code").click();
  await expect(card.getByTestId("save-design")).toBeVisible();
  await expect(page).toHaveURL(/design=1/);
  await backToCode.click();
  await expect(card.getByTestId("download-png")).toBeVisible();
  await expect(page).not.toHaveURL(/design=1/);
  await page.goBack();
  await expect(card.getByTestId("save-design")).toBeVisible();
  page.off("request", watch);
  expect(pageLoads).toEqual([]);
  await page.reload();
  await expect(card.getByTestId("save-design")).toBeVisible();
  await capture(page, `${width}-design`);
  await card.locator('[data-testid^="kit-color-"]').last().click();
  const chosen = JSON.parse(await card.locator('input[name="style"]').inputValue()).foreground as string;
  await card.getByTestId("save-design").click();
  await expect(card.getByTestId("code-page-status")).toContainText("Design saved");
  expect((await card.getByTestId("compact-qr").innerHTML()).toLowerCase()).toContain(chosen.slice(1).toLowerCase()); // "#" is encoded in the picture
  // Back link, rather than a new search, preserves the actual list query.
  await page.getByTestId(mobile ? "account-back" : "code-back").click();
  await expect(searchInput).toHaveValue("Table menu");
  await openFilters(page);
  await page.getByTestId("clear-filters").click();
  await closeDialog(page, "filters-sheet");
  await expect(cards).toHaveCount(3);

  await page.goto("/dashboard#your-data");
  await expect(page.getByTestId("export-scans-csv")).toBeVisible();
  await capture(page, `${width}-download-all`);
  await closeDialog(page, "download-everything-sheet");
  await page.evaluate(() => { location.hash = "your-data"; });
  await expect(page.getByTestId("export-scans-csv")).toBeVisible();
  await closeDialog(page, "download-everything-sheet");

  expect((await db.from("codes").update({ name: "A".repeat(60), destination: "https://yourcafe.com/menu" }).eq("id", menu.id)).error).toBeNull();
  expect((await db.from("codes").delete().in("id", codes.filter(c => c.id !== menu.id).map(c => c.id))).error).toBeNull();
  for (const lang of ["en", "de", "uk"]) {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${lang === "en" ? "" : "/" + lang}/dashboard`);
    await expect(cards).toHaveCount(1);
    await expect(cards).toBeVisible();
    await capture(page, `360-${lang}-list`);
    await openDashboardCard(row);
    await capture(page, `360-${lang}-code`);
  }

  // Past due stays visible without opening anything; archived codes still work, stopped ones hide edit controls.
  expect((await db.from("subscriptions").update({ status: "past_due" }).eq("id", sub.data!.id)).error).toBeNull();
  await page.goto("/dashboard");
  await expect(page.getByTestId("subscription-past-due")).toBeVisible();
  await capture(page, "past-due");
  expect((await db.from("subscriptions").update({ status: "active" }).eq("id", sub.data!.id)).error).toBeNull();
  for (const status of ["archived", "blocked", "active"]) {
    expect((await db.from("codes").update({ status }).eq("id", menu.id)).error).toBeNull();
    await page.goto(`/dashboard/codes/${menu.id}`);
    await expect(card).toHaveAttribute("data-status", status);
    if (status === "archived") await expect(card.getByTestId("code-status")).toContainText("still working");
    if (status === "blocked") {
      await expect(card.getByTestId("edit-code")).toHaveCount(0);
      await expect(card.getByTestId("design-code")).toHaveCount(0);
      await expect(card.getByTestId("code-menu")).toHaveCount(0);
      await expect(card.getByTestId("download-png")).toBeVisible();
      await capture(page, "blocked");
    }
  }

  const otherEmail = uniqueEmail("codes-other");
  const otherUser = await db.auth.admin.createUser({ email: otherEmail, email_confirm: true });
  expect(otherUser.error).toBeNull();
  const otherId = otherUser.data.user!.id;
  expect((await db.from("team_members").insert({
    account_id: ownerId, user_id: otherId, email: otherEmail, role: "viewer", accepted_at: new Date().toISOString(),
  })).error).toBeNull();
  const otherContext = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width: 360, height: 800 } });
  try {
    await signInBuyer(otherContext, otherEmail);
    const viewer = await otherContext.newPage();
    await viewer.goto("/dashboard");
    if (await viewer.getByTestId("cookie-reject").isVisible()) await viewer.getByTestId("cookie-reject").click();
    await expect(viewer.getByTestId("new-code")).toBeVisible();
    await capture(viewer, "empty");
    // A foreign code id must never return that code, nor offer any actions.
    await viewer.goto(`/dashboard/codes/${menu.id}`);
    // Next.js adds its own tag to the page's one; none of them may allow indexing.
    await expect(viewer.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    await expect(viewer.locator('meta[name="robots"]:not([content*="noindex"])')).toHaveCount(0);
    await expect(viewer.getByTestId("code-not-found")).toBeVisible();
    await expect(viewer.getByTestId(`code-details-${menu.id}`)).toHaveCount(0);
    await viewer.goto("/dashboard");
    await openAccountMenu(viewer);
    await viewer.getByTestId("account-switcher").selectOption(ownerId);
    await viewer.getByTestId("switch-account").click();
    await expect(viewer.getByTestId("account-menu-sheet")).toBeHidden();
    const shared = await openDashboardCard(viewer.getByTestId("code-card"));
    await expect(shared.getByTestId("download-png")).toBeVisible();
    for (const id of ["edit-code", "design-code", "code-menu", "archive-code", "transfer-code", "assign-labels", "code-address"]) {
      await expect(shared.getByTestId(id)).toHaveCount(0);
    }
    await overflowFree(viewer);
    await viewer.goto("/dashboard");
    await openAccountMenu(viewer);
    await expect(viewer.getByTestId("manage-labels")).toHaveCount(0);
    await closeDialog(viewer, "account-menu-sheet");
    expect((await db.from("team_members").update({ role: "editor" }).eq("account_id", ownerId).eq("user_id", otherId)).error).toBeNull();
    await viewer.goto(`/dashboard/codes/${menu.id}`);
    await expect(viewer.getByTestId("edit-code")).toBeVisible();
    await openSheet(viewer.getByTestId("code-menu"), viewer.getByTestId("code-menu-panel"));
    await expect(viewer.getByTestId("transfer-code")).toHaveCount(0);
    await closeDialog(viewer, "code-menu-panel");
  } finally { await otherContext.close(); }

  const contact = await db.from("codes").insert({
    owner_id: ownerId, slug: `vc${token.slice(0, 8)}`, name: "Cafe contact",
    content_type: "vcard", destination: "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Example;Ada;;;\r\nFN:Ada Example\r\nEMAIL:ada@example.com\r\nEND:VCARD",
    status: "active", paid_at: new Date().toISOString(),
  }).select("id").single();
  expect(contact.error).toBeNull();
  await page.goto(`/dashboard/codes/${contact.data!.id}`);
  const contactCard = page.getByTestId(`code-details-${contact.data!.id}`);
  await expect(contactCard).toContainText("Ada Example");
  await contactCard.getByTestId("edit-code").click();
  await expect(contactCard.getByTestId("contact-firstName")).toHaveValue("Ada");
  await capture(page, "contact-edit");
  await closeDialog(page, "code-edit-sheet");
});
