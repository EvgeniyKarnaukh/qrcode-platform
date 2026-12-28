import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { localDb, openSheet, signInBuyer, uniqueEmail } from "./helpers";
import { openAccountMenu } from "./helpers";

async function capture(page: Page, info: TestInfo, name: string) {
  // Text checks also match streamed content that is still hidden, so wait until it is shown.
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('[hidden][id^="S:"]').length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // Next streams the <title> after the page body, so axe could run before it arrives. A page without a title still fails here.
  await expect(page).toHaveTitle(/\S/);
  await info.attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(n => n.target) })), name).toEqual([]);
}

test("Clients list, reports, forms, archive and restore", async ({ page, context, browser }, info) => {
  test.slow();
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const db = localDb();
  const email = uniqueEmail("new-clients");
  const owner = await db.auth.admin.createUser({ email, email_confirm: true });
  expect(owner.error).toBeNull();
  const id = owner.data.user!.id;
  expect((await db.from("subscriptions").insert({
    user_id: id, plan: "agency", period: "monthly", status: "active",
    stripe_customer_id: `cus_${id}`, stripe_subscription_id: `sub_${id}`,
    current_period_start: new Date().toISOString(), current_period_end: new Date(Date.now() + 30 * 86_400_000).toISOString(),
  })).error).toBeNull();
  await signInBuyer(context, email);
  await page.goto("/dashboard/clients");
  await expect(page.getByTestId("client-usage")).toHaveText("0 of 25 workspaces");
  if (await page.getByTestId("cookie-reject").isVisible()) await page.getByTestId("cookie-reject").click();
  await capture(page, info, "clients-empty");
  const trigger = page.getByTestId("open-add-client");
  const sheet = page.getByTestId("add-client-sheet");
  await openSheet(trigger, sheet);
  await expect(page.getByTestId("client-name")).toBeFocused();
  await capture(page, info, "add-client");
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await openSheet(trigger, sheet);
  await page.getByTestId("client-name").fill(" ");
  await page.getByTestId("create-client").click();
  await expect(page.getByTestId("client-sheet-error")).toBeVisible();
  await expect(page.getByTestId("client-name")).toHaveValue(" ");
  await capture(page, info, "add-error");
  const longName = "A".repeat(60);
  await page.getByTestId("client-name").fill(longName);
  await page.getByTestId("client-email").fill("contact-with-long-address@example.com");
  await page.getByTestId("create-client").click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByTestId("clients-status")).toHaveText("Saved.");
  await expect(page.getByTestId("client-name-text")).toHaveText(longName);
  await capture(page, info, "clients-list");
  const detail = (await page.getByTestId("client-detail").getAttribute("href"))!;
  const clientId = detail.split("/").pop()!;
  await page.getByTestId("client-detail").click();
  await expect(page.getByTestId("client-menu")).toBeVisible();
  await expect(page.getByTestId("client-total")).toHaveCount(0);
  await expect(page.getByTestId("client-report-csv")).toHaveCount(0);
  await capture(page, info, "client-empty");

  const codes = [{ name: "Table menu", scans: 5 }, { name: "Flyer", scans: 2 }, { name: "Poster", scans: 0 }];
  for (const [index, code] of codes.entries()) {
    const row = await db.from("codes").insert({
      owner_id: id, client_id: clientId, slug: `c25-${id.slice(0, 8)}-${index}`, name: code.name,
      destination: "https://example.com", status: "active", paid_at: new Date().toISOString(),
    }).select("id").single();
    expect(row.error).toBeNull();
    if (code.scans) expect((await db.from("scan_daily").insert({
      code_id: row.data!.id, day: new Date().toISOString().slice(0, 10), country: "IE", device: "mobile", os: "ios", scans: code.scans,
    })).error).toBeNull();
  }
  await page.reload();
  await expect(page.getByTestId("client-total")).toHaveText("7");
  await expect(page.getByTestId("client-report-row")).toHaveCount(3);
  await expect(page.getByTestId("client-report")).toBeHidden();
  await capture(page, info, "client-report");
  const menu = page.getByTestId("client-menu-panel");
  await openSheet(page.getByTestId("client-menu"), menu);
  await expect(page.getByTestId("print-report")).toBeVisible();
  await capture(page, info, "client-menu");
  if (info.project.name === "desktop") {
    // A late scroll event of a page that did not move keeps the menu; real scrolling closes it.
    await page.evaluate(() => { document.dispatchEvent(new Event("scroll")); });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(menu).toBeVisible();
    await page.mouse.move(640, 600);
    await page.mouse.wheel(0, 200);
    await expect(menu).toHaveCount(0);
    await openSheet(page.getByTestId("client-menu"), menu);
  }
  await openSheet(page.getByTestId("edit-client"), page.getByTestId("edit-client-sheet"));
  await expect(menu).toBeHidden();
  await expect(page.getByTestId("client-name")).toBeFocused();
  await capture(page, info, "client-edit");
  await page.getByTestId("client-name").fill("Harbour Café " + "A".repeat(47));
  await page.getByTestId("rename-client").click();
  await expect(page.getByTestId("clients-status")).toHaveText("Saved.");
  await expect(page.getByTestId("client-menu")).toBeFocused();
  await openSheet(page.getByTestId("client-menu"), menu);
  await page.getByTestId("archive-client").click();
  await expect(menu).toHaveCount(0);
  await capture(page, info, "client-archived");
  await page.goto("/dashboard/clients");
  await expect(page.getByTestId("client-usage")).toHaveText("0 of 25 workspaces");
  const archived = page.getByTestId("archived-clients");
  await expect(archived).not.toHaveAttribute("open", "");
  await capture(page, info, "archived-closed");
  await archived.click();
  await expect(page.getByTestId("client-row")).toHaveAttribute("data-archived", "true");
  await capture(page, info, "archived-list");
  await page.getByTestId("archive-client").click();
  await expect(page.getByTestId("client-row")).toHaveAttribute("data-archived", "false");
  await expect(page.getByTestId("client-usage")).toHaveText("1 of 25 workspaces");
  for (const lang of ["en", "de", "uk"]) {
    const prefix = lang === "en" ? "" : "/" + lang;
    await page.goto(prefix + "/dashboard/clients");
    await expect(page.getByTestId("client-row")).toBeVisible();
    await capture(page, info, `clients-${lang}`);
    await openSheet(trigger, sheet);
    await capture(page, info, `add-client-${lang}`);
    await page.keyboard.press("Escape");
    await page.goto(prefix + detail);
    await expect(page.getByTestId("client-total")).toHaveText("7");
    await capture(page, info, `client-${lang}`);
  }
  const viewerEmail = uniqueEmail("new-clients-viewer");
  const viewer = await db.auth.admin.createUser({ email: viewerEmail, email_confirm: true });
  expect(viewer.error).toBeNull();
  expect((await db.from("team_members").insert({
    account_id: id, user_id: viewer.data.user!.id, email: viewerEmail, role: "viewer", accepted_at: new Date().toISOString(),
  })).error).toBeNull();
  const otherContext = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width: info.project.name === "mobile" ? 360 : 1280, height: 800 } });
  try {
    await signInBuyer(otherContext, viewerEmail);
    const other = await otherContext.newPage();
    await other.goto("/dashboard");
    if (await other.getByTestId("cookie-reject").isVisible()) await other.getByTestId("cookie-reject").click();
    await openAccountMenu(other);
    await other.getByTestId("account-switcher").selectOption(id);
    await other.getByTestId("switch-account").click();
    await expect.poll(async () => (await otherContext.cookies()).find(cookie => cookie.name === "ltqr_account")?.value).toBe(id);
    await other.goto("/dashboard/clients");
    await expect(other.getByTestId("client-row")).toBeVisible();
    await expect(other.getByTestId("open-add-client")).toHaveCount(0);
    await capture(other, info, "clients-as-viewer");
    await other.goto(detail);
    await expect(other.getByTestId("client-total")).toHaveText("7");
    await openSheet(other.getByTestId("client-menu"), other.getByTestId("client-menu-panel"));
    await expect(other.getByTestId("print-report")).toBeVisible();
    await expect(other.getByTestId("edit-client")).toHaveCount(0);
    await expect(other.getByTestId("archive-client")).toHaveCount(0);
    await capture(other, info, "client-viewer-menu");
  } finally { await otherContext.close(); }
  expect((await db.from("subscriptions").update({ status: "canceled" }).eq("user_id", id)).error).toBeNull();
  await page.goto("/dashboard/clients");
  await expect(page.getByTestId("clients-plan-note")).toBeVisible();
  await expect(page.getByTestId("open-add-client")).toHaveCount(0);
  await capture(page, info, "clients-plan-note");
});
