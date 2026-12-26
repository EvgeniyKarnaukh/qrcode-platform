import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { localDb, openSheet, signInBuyer, uniqueEmail } from "./helpers";
import { openAccountMenu } from "./helpers";

async function capture(page: Page, info: TestInfo, name: string) {
  // Text checks also match streamed content that is still hidden, so wait until it is shown.
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('[hidden][id^="S:"]').length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await info.attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(n => n.target) })), name).toEqual([]);
}

test("Own domain steps, record names, errors, safe confirmation and multiple domains", async ({ page, context, request, browser }, info) => {
  test.slow();
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const db = localDb();
  const email = uniqueEmail("new-domains");
  const owner = await db.auth.admin.createUser({ email, email_confirm: true });
  expect(owner.error).toBeNull();
  const id = owner.data.user!.id;
  expect((await db.from("subscriptions").insert({
    user_id: id, plan: "agency", period: "monthly", status: "active",
    stripe_customer_id: `cus_${id}`, stripe_subscription_id: `sub_${id}`,
    current_period_start: new Date().toISOString(), current_period_end: new Date(Date.now() + 30 * 86_400_000).toISOString(),
  })).error).toBeNull();
  const host = `go.c25-${id.slice(0, 8)}.com`;
  const another = `go.c25-${id.slice(0, 8)}.co.uk`;
  await signInBuyer(context, email);
  await page.goto("/dashboard/domains");
  if (await page.getByTestId("cookie-reject").isVisible()) await page.getByTestId("cookie-reject").click();
  await expect(page.getByTestId("domain-input")).toBeVisible();
  await expect(page.getByTestId("domains-promise")).toBeVisible();
  await capture(page, info, "domain-start");
  await page.getByTestId("domain-input").fill("brand.com");
  await page.getByTestId("domain-add").click();
  await expect(page.getByTestId("domain-add-status")).not.toBeEmpty();
  await expect(page.getByTestId("domain-input")).toHaveValue("brand.com");
  await capture(page, info, "domain-start-error");

  await page.getByTestId("domain-input").fill(host);
  await page.getByTestId("domain-add").click();
  const card = page.getByTestId("domain-card");
  await expect(card).toHaveAttribute("data-state", "waiting_dns");
  await expect(page.getByTestId("domain-record-name")).toHaveText("go");
  await capture(page, info, "domain-waiting");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByTestId("domain-record-name-copy").click();
  await expect(page.getByTestId("domain-record-name-copy")).toContainText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("go");
  await expect(page.getByTestId("domain-record-name-copy")).toHaveText("Copy", { timeout: 5000 });
  const target = (await page.getByTestId("domain-record-value").textContent())!;
  const fake = "http://localhost:12113/__set";
  await request.post(fake, { data: { hostname: host, cname: target } });
  await page.getByTestId("domain-check").click();
  await expect(card).toHaveAttribute("data-state", "issuing");
  await capture(page, info, "domain-issuing");
  await request.post(fake, { data: { hostname: host, answers: true } });
  await page.getByTestId("domain-check").click();
  await expect(card).toHaveAttribute("data-state", "active");
  await expect(page.getByTestId("domain-codes")).toContainText("0 codes");
  await capture(page, info, "domain-active");
  const code = await db.from("codes").insert({
    owner_id: id, slug: `c25domain-${id.slice(0, 8)}`, name: "Menu", destination: "https://example.com", status: "active", paid_at: new Date().toISOString(),
  }).select("id").single();
  expect(code.error).toBeNull();
  await page.getByTestId("domain-use-all").click();
  await expect(page.getByTestId("domain-codes")).toContainText("Changed 1 code");
  await capture(page, info, "domain-active-changed");

  const question = page.getByTestId("domain-remove-sheet");
  await openSheet(page.getByTestId("domain-remove-open"), question);
  await expect(page.getByTestId("domain-remove-keep")).toBeFocused();
  await capture(page, info, "domain-disconnect");
  await page.getByTestId("domain-remove").click();
  await expect(page.getByTestId("domain-remove-status")).toContainText("Codes still use this address");
  await capture(page, info, "domain-disconnect-error");
  await page.getByTestId("domain-remove-keep").click();
  await expect(question).toHaveCount(0);
  await expect(page.getByTestId("domain-remove-open")).toBeFocused();
  await openSheet(page.getByTestId("domain-another"), page.getByTestId("domain-add-sheet"));
  await expect(page.getByTestId("domain-input")).toBeFocused();
  await capture(page, info, "domain-add-another");
  await page.getByTestId("domain-input").fill(another);
  await page.getByTestId("domain-add").click();
  await expect(page.getByTestId("domain-row")).toHaveCount(2);
  await capture(page, info, "domains-list");

  const second = page.getByTestId("domain-row").filter({ hasText: another });
  const secondHref = (await second.getAttribute("href"))!;
  const firstHref = (await page.getByTestId("domain-row").filter({ hasText: host }).getAttribute("href"))!;
  await second.click();
  await expect(page.getByTestId("domain-record-name")).toHaveText(another);
  await capture(page, info, "domain-four-part-record");
  await openSheet(page.getByTestId("domain-remove-open"), question);
  await expect(page.getByTestId("domain-remove-keep")).toBeFocused();
  await capture(page, info, "domain-disconnect-waiting");
  await page.keyboard.press("Escape");

  expect((await db.from("custom_domains").update({ broken: true }).eq("account_id", id).eq("hostname", host)).error).toBeNull();
  await page.goto(firstHref);
  await expect(card).toHaveAttribute("data-state", "broken");
  await expect(page.getByTestId("domain-check")).toHaveCount(0);
  await capture(page, info, "domain-broken");

  for (const lang of ["en", "de", "uk"]) {
    const prefix = lang === "en" ? "" : "/" + lang;
    await page.goto(prefix + "/dashboard/domains?domain=unknown");
    await expect(page.getByTestId("domain-row")).toHaveCount(2);
    await capture(page, info, `domain-list-${lang}`);
    await page.goto(prefix + secondHref);
    await expect(page.getByTestId("domain-record-name")).toHaveText(another);
    await capture(page, info, `domain-record-${lang}`);
    await openSheet(page.getByTestId("domain-remove-open"), question);
    await capture(page, info, `domain-question-${lang}`);
    await page.keyboard.press("Escape");
  }
  // A read-only team member can inspect the records but cannot connect, check or disconnect.
  const viewerEmail = uniqueEmail("new-domain-viewer");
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
    await other.goto(secondHref);
    await expect(other.getByTestId("domain-record-name")).toHaveText(another);
    for (const testId of ["domain-add", "domain-check", "domain-remove-open", "domain-use-all", "domain-reset-all", "domain-another"]) {
      await expect(other.getByTestId(testId)).toHaveCount(0);
    }
    await capture(other, info, "domain-read-only");
  } finally { await otherContext.close(); }
  await page.goto("/dashboard/domains");
  await expect(page.getByTestId("domain-row")).toHaveCount(2);
  // Losing the plan leaves the domains and the reset control visible.
  expect((await db.from("subscriptions").update({ status: "canceled" }).eq("user_id", id)).error).toBeNull();
  await page.reload();
  await expect(page.getByTestId("domains-note")).toBeVisible();
  await expect(page.getByTestId("domain-reset-all")).toBeVisible();
  await expect(page.getByTestId("domain-another")).toHaveCount(0);
  await capture(page, info, "domains-plan-ended");
});
