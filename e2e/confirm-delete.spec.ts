import { openSubscriptionSheet } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { localDb, openSheet, signInBuyer, uniqueEmail } from "./helpers";

/** The question is open: it fits the screen, passes axe, and "keep" changes nothing. */
async function checkQuestion(page: Page, info: TestInfo, testId: string, name: string) {
  const menus: Record<string, [string, string]> = {
    "remove-member": ["member-menu", "member-menu-panel"],
    "brand-kit-delete": ["brand-kit-open", "brand-kit-sheet"],
    "api-key-revoke": ["api-key-menu", "api-key-menu-panel"],
    "webhook-remove": ["webhook-menu", "webhook-menu-panel"],
  };
  const [trigger, panel] = menus[testId];
  const opener = page.getByTestId(trigger);
  await openSheet(opener, page.getByTestId(panel));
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
  await openSubscriptionSheet(page, "agency");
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
  await page.getByTestId("brand-kit-new").click();
  await page.getByTestId("brand-kit-name").fill("Example colours");
  await page.getByTestId("brand-kit-create").click();
  await checkQuestion(page, info, "brand-kit-delete", "brand-kit");
  await expect(page.getByTestId("brand-kit-row")).toHaveCount(1);

  await page.goto("/dashboard/api");
  await openSheet(page.getByTestId("open-new-key"), page.getByTestId("new-key-sheet"));
  await page.getByTestId("api-key-name").fill("Example integration");
  await page.getByTestId("api-key-create").click();
  await page.getByTestId("secret-saved").click();
  await checkQuestion(page, info, "api-key-revoke", "api-key");
  await openSheet(page.getByTestId("open-new-webhook"), page.getByTestId("new-webhook-sheet"));
  await page.getByTestId("webhook-url").fill("https://example.com/ltqr-webhook");
  await page.getByTestId("webhook-create").click();
  await page.getByTestId("secret-saved").click();
  await checkQuestion(page, info, "webhook-remove", "webhook");
  await openSheet(page.getByTestId("webhook-menu"), page.getByTestId("webhook-menu-panel"));
  await openSheet(page.getByTestId("webhook-remove"), page.getByTestId("webhook-remove-question"));
  await page.getByTestId("webhook-remove-yes").click();
  await expect(page.getByTestId("webhook-remove")).toHaveCount(0);
  await expect(page.getByTestId("webhook-row")).toHaveCount(0);
  await openSheet(page.getByTestId("api-key-menu"), page.getByTestId("api-key-menu-panel"));
  await openSheet(page.getByTestId("api-key-revoke"), page.getByTestId("api-key-revoke-question"));
  await page.getByTestId("api-key-revoke-yes").click();
  await expect(page.getByTestId("api-key-revoke")).toHaveCount(0);
  await expect(page.getByTestId("api-key-row")).toHaveCount(0);
});
