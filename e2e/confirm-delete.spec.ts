import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { localDb, openSheet, signInBuyer, uniqueEmail } from "./helpers";

/** The question is open: it fits the screen, passes axe, and "keep" changes nothing. */
async function checkQuestion(page: Page, info: TestInfo, testId: string, name: string) {
  const opener = page.getByTestId(testId === "remove-member" ? "member-menu" : testId);
  if (testId === "remove-member") await openSheet(opener, page.getByTestId("member-menu-panel"));
  await openSheet(page.getByTestId(testId), page.getByTestId(`${testId}-question`));
  await expect(page.getByTestId(`${testId}-question`)).toBeVisible();
  await expect(page.getByTestId(`${testId}-keep`)).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} must fit`).toBe(true);
  const { violations } = await new AxeBuilder({ page }).include(`[data-testid="${testId}-question"]`)
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map(v => v.id), name).toEqual([]);
  await info.attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
  await page.getByTestId(`${testId}-keep`).click();
  await expect(opener).toBeFocused();
}

test("deleting in the account asks first, and only yes deletes", async ({ page, context }, info) => {
  if (info.project.name === "mobile") await page.setViewportSize({ width: 360, height: 800 });
  const email = uniqueEmail(`confirm-${info.project.name}`);
  const user = await localDb().auth.admin.createUser({ email, email_confirm: true });
  expect(user.error).toBeNull();
  await page.goto("/pricing");
  await page.getByTestId("subscription-consent-agency").check();
  await page.getByTestId("subscribe-agency").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toBeVisible();
  await signInBuyer(context, email);

  await page.goto("/dashboard/team");
  await openSheet(page.getByTestId("open-invite"), page.getByTestId("invite-sheet"));
  await page.getByTestId("invite-member-email").fill(uniqueEmail("confirm-guest"));
  await page.getByTestId("invite-member").click();
  await expect(page.getByTestId("member-menu")).toBeVisible();
  await checkQuestion(page, info, "remove-member", "team");
  await page.goto("/de/dashboard/team");
  await checkQuestion(page, info, "remove-member", "team-de");
  await openSheet(page.getByTestId("member-menu"), page.getByTestId("member-menu-panel"));
  await openSheet(page.getByTestId("remove-member"), page.getByTestId("remove-member-question"));
  await page.getByTestId("remove-member-yes").click();
  await expect(page.getByTestId("remove-member")).toHaveCount(0);
  await expect(page.getByTestId("team-member")).toHaveCount(0);

  await page.goto("/dashboard/brand-kits");
  await page.getByTestId("brand-kit-name").fill("Example colours");
  await page.getByTestId("brand-kit-create").click();
  await checkQuestion(page, info, "brand-kit-delete", "brand-kit");
  await expect(page.getByTestId("brand-kit-row")).toHaveCount(1);

  await page.goto("/dashboard/api");
  await page.getByTestId("api-key-name").fill("Example integration");
  await page.getByTestId("api-key-create").click();
  await checkQuestion(page, info, "api-key-revoke", "api-key");
  await page.locator("#webhook-url").fill("https://example.com/ltqr-webhook");
  await page.locator("form", { has: page.locator("#webhook-url") }).locator("button[type=submit]").click();
  await checkQuestion(page, info, "webhook-remove", "webhook");
  await page.getByTestId("webhook-remove").click();
  await page.getByTestId("webhook-remove-yes").click();
  await expect(page.getByTestId("webhook-remove")).toHaveCount(0);
  await page.getByTestId("api-key-revoke").click();
  await page.getByTestId("api-key-revoke-yes").click();
  await expect(page.getByTestId("api-key-revoke")).toHaveCount(0);
});
