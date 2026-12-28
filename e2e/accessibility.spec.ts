import { openSubscriptionSheet } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { openDashboardCard, openDashboardSearch, openSheet, localDb, sendStripeEvent, signInBuyer, uniqueEmail } from "./helpers";
import { openAccountMenu, closeDialog, openFilters } from "./helpers";

// The existing CI projects give us Chromium on a desktop and a mobile device.
// Override their viewport widths explicitly (Pixel 7's default is not 360px).
test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

async function audit(page: Page, state: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // Next streams the <title> after the page body, so axe could run before it arrives. A page without a title still fails here.
  await expect(page).toHaveTitle(/\S/);
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  const failures = results.violations.map(({ id, impact, description, nodes }) => ({
    id, impact, description,
    nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }));
  await test.info().attach(`axe-${state.replace(/[^\w-]/g, "-")}`, {
    body: JSON.stringify({ violations: results.violations, incomplete: results.incomplete }, null, 2), contentType: "application/json",
  });
  expect.soft(failures, `${state}: WCAG 2.2 AA violations`).toEqual([]);
}

async function visit(page: Page, path: string, marker?: string) {
  const response = await page.goto(path, { waitUntil: "load" });
  expect(response?.ok(), `HTTP success for ${path}`).toBeTruthy();
  if (marker) await expect(page.getByTestId(marker).first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(new URL(page.url()).pathname).toBe(path);
}

const publicPages: { path: string; marker?: string }[] = [
  { path: "/", marker: "kind-picker" },
  { path: "/create", marker: "create-kind-picker" },
  { path: "/pricing", marker: "choose-business" },
  { path: "/packs", marker: "pack-checkout-pack_10" },
  { path: "/login", marker: "login-email" },
  { path: "/codex" },
  { path: "/faq", marker: "faq-title" },
  { path: "/help", marker: "help-title" },
  { path: "/help/create-free", marker: "help-article-title" },
  { path: "/terms" },
  { path: "/privacy" },
  { path: "/refund-policy" },
  { path: "/cancel", marker: "cancel-continue" },
  { path: "/support" },
  { path: "/developers", marker: "api-auth-title" },
  // The actual GS1 page slug is /gs1-digital-link-generator, not /gs1.
  { path: "/gs1-digital-link-generator", marker: "gs1-gtin" },
  { path: "/qr-code-for-restaurant-menu" },
  ...["de", "uk"].flatMap(lang => [
    { path: `/${lang}`, marker: "kind-picker" },
    { path: `/${lang}/pricing`, marker: "choose-business" },
  ]),
];

for (const { path, marker } of publicPages) {
  test(`axe: public ${path}`, async ({ page }) => {
    await visit(page, path, marker);
    await expect(page.getByTestId("cookie-banner")).toBeVisible();
    if (["/", "/de", "/uk"].includes(path)) await audit(page, `${path} cookie banner`);
    await page.getByTestId("cookie-reject").click();
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
    await audit(page, path);
    if (path === "/" || path === "/create") {
      await page.getByTestId(path === "/" ? "free-design" : "create-design-row").click();
      await page.getByTestId("style-logo").click();
      await page.getByTestId("style-more-settings").click();
      await audit(page, `${path} expanded style panel`);
    }
  });
}

// Real app checkout and sign-in against the existing local Supabase / fake Stripe only.
// A paid contact code exercises the hosted vCard, a populated dashboard and its receipt.
// An Agency subscription exercises the actual team and client controls, not upgrade notices.
test("axe: hosted contact and signed-in owner pages", async ({ page, context, request }, info) => {
  test.slow();
  localDb(); // refuses non-local Supabase
  expect(process.env.STRIPE_API_BASE).toBe("http://localhost:12111");
  const email = uniqueEmail(`accessibility-${info.project.name}`);
  await visit(page, "/create", "create-kind-picker");
  await page.getByTestId("cookie-reject").click();
  await page.getByTestId("create-kind-picker").click();
  await page.getByTestId("create-kind-contact").click();
  await page.getByTestId("contact-firstName").fill("Accessibility");
  await page.getByTestId("contact-lastName").fill("Test");
  await page.getByTestId("contact-contactPhone").fill("+35312345678");
  await page.getByTestId("contact-contactEmail").fill(email);
  await page.getByTestId("contact-company").fill("Example company");
  await page.getByTestId("contact-contactWebsite").fill("https://example.com/");
  await page.getByTestId("create-consent").check();
  await page.getByTestId("create-checkout").click();
  await expect(page.getByTestId("fake-email")).toBeVisible();
  const sessionId = new URL(page.url()).pathname.split("/").pop()!;
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  const ready = page.getByTestId("code-ready");
  await expect(ready).toBeVisible();
  const slug = await ready.getAttribute("data-slug");
  expect(slug).toBeTruthy();
  expect((await sendStripeEvent(request, "checkout.session.completed", { id: sessionId, object: "checkout.session", mode: "payment" })).ok()).toBeTruthy();
  await visit(page, `/qr/${slug}`, "hosted-contact");
  await audit(page, "hosted vCard");

  await visit(page, "/pricing", "choose-agency");
  await openSubscriptionSheet(page, "agency");
  await page.getByTestId("subscription-consent-agency").check();
  await page.getByTestId("subscribe-agency").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toHaveAttribute("data-plan", "agency");
  await signInBuyer(context, email);
  await visit(page, "/dashboard", "code-card");
  await openAccountMenu(page);
  await expect(page.getByTestId("subscription-card")).toHaveAttribute("data-plan", "agency");
  await audit(page, "dashboard account menu");
  await page.getByTestId("your-data-toggle").click();
  await audit(page, "dashboard export sheet");
  await closeDialog(page, "download-everything-sheet");
  await openDashboardSearch(page);
  await openFilters(page);
  await audit(page, "dashboard filters");
  await closeDialog(page, "filters-sheet");
  await openDashboardCard(page.getByTestId("code-card").first());
  await audit(page, "dashboard code detail");
  await visit(page, "/dashboard/receipts", "receipt-row");
  await audit(page, "dashboard receipts");
  await visit(page, "/dashboard/team", "team-owner");
  await audit(page, "dashboard team");
  await openSheet(page.getByTestId("open-invite"), page.getByTestId("invite-sheet"));
  await expect(page.getByTestId("invite-member-email")).toBeVisible();
  await audit(page, "dashboard team invite");
  await page.getByTestId("team-sheet-close").click();
  await visit(page, "/dashboard/clients", "client-usage");
  await openSheet(page.getByTestId("open-add-client"), page.getByTestId("add-client-sheet"));
  await audit(page, "dashboard clients add");
  await page.getByTestId("client-name").fill("Example client");
  await page.getByTestId("create-client").click();
  await expect(page.getByTestId("client-row")).toBeVisible();
  await audit(page, "dashboard clients");
  await visit(page, "/dashboard/brand-kits", "brand-kit-usage");
  await audit(page, "brand kits");
  await page.getByTestId("brand-kit-new").click();
  await expect(page.getByTestId("brand-kit-create-form")).toBeVisible();
  await audit(page, "new brand kit");
  await visit(page, "/dashboard/api", "open-new-key");
  await audit(page, "API");
  await openSheet(page.getByTestId("open-new-key"), page.getByTestId("new-key-sheet"));
  await audit(page, "new API key");
  await page.keyboard.press("Escape");
  await openSheet(page.getByTestId("open-new-webhook"), page.getByTestId("new-webhook-sheet"));
  await audit(page, "new daily report address");
});

// Tab, not locator.focus(), proves the control is reachable in the real tab order.
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let index = 0; index < 200; index++) {
    if (await target.evaluate(element => element === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
  await expect.poll(() => target.evaluate(element => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    const center = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return element.matches(":focus-visible") && style.outlineStyle !== "none" &&
      parseFloat(style.outlineWidth) >= 2 && !!center && (center === element || element.contains(center));
  })).toBe(true);
}

async function keyboardMenu(page: Page) {
  const toggle = page.getByTestId("public-menu-toggle");
  if (await toggle.isVisible()) {
    await tabTo(page, toggle);
    await page.keyboard.press("Enter");
  }
}

test("keyboard: cookie banner, language switcher, style panel and checkout controls", async ({ page }, info) => {
  test.slow();
  expect(process.env.STRIPE_API_BASE).toBe("http://localhost:12111");
  await visit(page, "/", "kind-picker");
  await tabTo(page, page.getByTestId(`cookie-banner-settings-${info.project.name === "mobile" ? "mobile" : "desktop"}`));
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("cookie-dialog")).toBeVisible();
  await audit(page, "cookie settings dialog");
  await tabTo(page, page.getByTestId("cookie-close-settings"));
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("cookie-dialog")).toBeHidden();
  await keyboardMenu(page);
  await tabTo(page, page.getByTestId("language-switcher")); // still reachable with banner present
  if (await page.getByTestId("public-menu-toggle").isVisible()) await page.keyboard.press("Escape");
  await tabTo(page, page.getByTestId("cookie-reject"));
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  await keyboardMenu(page);
  await tabTo(page, page.getByTestId("language-switcher"));
  await page.keyboard.press("ArrowDown");
  await expect(page).toHaveURL(/\/de$/);
  await keyboardMenu(page);
  await tabTo(page, page.getByTestId("language-switcher"));
  await page.keyboard.press("Home");
  await expect(page).toHaveURL("http://localhost:3000/");
  await tabTo(page, page.getByTestId("free-design"));
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByTestId("style-rounded"));
  await page.keyboard.press("Space");
  await expect(page.getByTestId("style-rounded")).toHaveAttribute("aria-pressed", "true");
  await tabTo(page, page.getByTestId("style-more-settings"));
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByTestId("style-foreground"));

  await visit(page, "/create", "create-destination");
  await tabTo(page, page.getByTestId("create-destination"));
  await page.keyboard.type("https://example.com/keyboard");
  await tabTo(page, page.getByTestId("create-consent"));
  await page.keyboard.press("Space");
  await expect(page.getByTestId("create-consent")).toBeChecked();
  await tabTo(page, page.getByTestId("create-checkout"));
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("fake-email")).toBeVisible();

  await visit(page, "/packs", "pack-checkout-pack_10");
  await tabTo(page, page.getByTestId("pack-consent-pack_10"));
  await page.keyboard.press("Space");
  await expect(page.getByTestId("pack-consent-pack_10")).toBeChecked();
  await tabTo(page, page.getByTestId("pack-checkout-pack_10"));
  await tabTo(page, page.getByTestId("pack-option-pack_10"));
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("pack-option-pack_50")).toBeChecked();
  await tabTo(page, page.getByTestId("pack-consent-pack_50"));
  await expect(page.getByTestId("pack-consent-pack_50")).toBeChecked();
  await tabTo(page, page.getByTestId("pack-checkout-pack_50"));
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("fake-email")).toBeVisible();

  await visit(page, "/pricing", "choose-agency");
  for (const plan of ["business", "agency"]) {
    await tabTo(page, page.getByTestId(`choose-${plan}`));
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("plan-sheet")).toBeVisible();
    await tabTo(page, page.getByTestId(`subscription-consent-${plan}`));
    await page.keyboard.press("Space");
    await expect(page.getByTestId(`subscription-consent-${plan}`)).toBeChecked();
    await tabTo(page, page.getByTestId(`subscribe-${plan}`));
    if (plan === "business") {
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("plan-sheet")).toBeHidden();
      await expect(page.getByTestId("choose-business")).toBeFocused();
    }
  }
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("fake-email")).toBeVisible();
});
