import { expect, test } from "@playwright/test";
import { SKUS, SUBSCRIPTION_PRICES } from "@/modules/billing";
import { formatPrice, LOCALES } from "@/modules/i18n";
import { captureC27, dismissCookies } from "./new-look-c27-helpers";
import { localDb, openSheet, openSubscriptionSheet, uniqueEmail } from "./helpers";

const FAKE_STRIPE = "http://localhost:12111";

test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("Pricing: pack radio choices, plan details and sheets, FAQ, waitlist validation", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/pricing");
  await dismissCookies(page);
  await expect(page.getByTestId("pack-choice-1")).toBeChecked();
  await expect(page.getByTestId("pack-buy")).toHaveAttribute("href", "/create");
  await captureC27(page, "prices-default");
  for (const [count, href] of [[10, "/packs#pack_10"], [50, "/packs#pack_50"], [1, "/create"]] as const) {
    await page.getByTestId(`pack-choice-${count}`).check();
    await expect(page.getByTestId("pack-buy")).toHaveAttribute("href", href);
    await captureC27(page, `prices-pack-${count}`);
  }
  await page.getByTestId("pack-choice-1").focus();
  for (const [count, href] of [[10, "/packs#pack_10"], [50, "/packs#pack_50"], [1, "/create"]] as const) {
    await page.keyboard.press("ArrowDown");
    await expect(page.getByTestId(`pack-choice-${count}`)).toBeChecked();
    await expect(page.getByTestId("pack-buy")).toHaveAttribute("href", href);
  }
  await expect(page.getByTestId("billing-period-yearly")).toHaveAttribute("aria-pressed", "true");
  for (const plan of ["business", "agency"] as const) {
    await page.getByTestId(`plan-more-toggle-${plan}`).click();
    await expect(page.getByTestId(`plan-more-${plan}`)).toHaveAttribute("open", "");
  }
  await captureC27(page, "prices-more");
  for (const plan of ["business", "agency"] as const) await page.getByTestId(`plan-more-toggle-${plan}`).click();
  for (const period of ["yearly", "monthly"] as const) {
    await page.getByTestId(`billing-period-${period}`).click();
    for (const plan of ["business", "agency"] as const) {
      const price = formatPrice("en", SUBSCRIPTION_PRICES[plan][period].amount);
      await expect(page.getByTestId(`subscription-price-${plan}`)).toHaveText(price);
      await openSubscriptionSheet(page, plan);
      await expect(page.getByTestId("plan-sheet-price")).toHaveText(price);
      const consent = page.getByTestId(`subscription-consent-${plan}`);
      await expect(consent).toBeFocused();
      await expect(consent).not.toBeChecked();
      await captureC27(page, `prices-${plan}-${period}`);
      await consent.check();
      await captureC27(page, `prices-${plan}-${period}-consent`);
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("plan-sheet")).toBeHidden();
      await expect(page.getByTestId(`choose-${plan}`)).toBeFocused();
      await openSubscriptionSheet(page, plan);
      await expect(consent).not.toBeChecked();
      await page.getByTestId("plan-close").click();
    }
  }
  // Server validation is independent of native required; keep the dialog
  // modal until the action returns, including Escape and backdrop clicks.
  await openSubscriptionSheet(page, "business");
  const consent = page.getByTestId("subscription-consent-business");
  const subscribe = page.getByTestId("subscribe-business");
  await subscribe.click();
  expect(await consent.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
  await consent.evaluate((el: HTMLInputElement) => { el.required = false; });
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/pricing", async route => {
    if (route.request().method() === "POST") await gate;
    await route.continue();
  });
  try {
    await subscribe.click();
    await expect(subscribe).toBeDisabled();
    await expect(page.getByTestId("plan-close")).toBeDisabled();
    await page.keyboard.press("Escape");
    await page.mouse.click(2, 2);
    await expect(page.getByTestId("plan-sheet")).toBeVisible();
  } finally { release(); }
  await expect(page.getByTestId("subscription-error-business")).toBeVisible();
  await expect(page.getByTestId("plan-sheet")).toBeVisible();
  await expect(page).toHaveURL(/\/pricing$/);
  await captureC27(page, "prices-consent-error");
  await page.unroute("**/pricing");
  await page.getByTestId("plan-close").click();
  for (let i = 0; i < 4; i++) await page.getByTestId(`pricing-faq-toggle-${i}`).click();
  await captureC27(page, "prices-questions");
  await openSheet(page.getByTestId("partner-open"), page.getByTestId("partner-sheet"));
  await expect(page.getByTestId("partner-waitlist-email")).toBeFocused();
  await expect(page.getByTestId("partner-contact")).toHaveAttribute("href", "/support#write");
  await captureC27(page, "prices-partner");
  await page.getByTestId("partner-waitlist-email").fill("invalid-email");
  await page.getByTestId("partner-company").fill("Example company");
  await page.getByTestId("partner-submit").click();
  await expect(page.getByTestId("partner-error")).toBeVisible();
  await expect(page.getByTestId("partner-waitlist-email")).toHaveValue("invalid-email");
  await expect(page.getByTestId("partner-company")).toHaveValue("Example company");
  await captureC27(page, "prices-partner-error");
  await page.getByTestId("partner-close").click();
  await expect(page.getByTestId("partner-open")).toBeFocused();
  await page.goto("/pricing#waitlist");
  await expect(page.getByTestId("partner-sheet")).toBeVisible();
  await page.getByTestId("partner-close").click();
  await expect(page.getByTestId("partner-sheet")).toBeHidden();
});

test("Pricing: server HTML, no-script pack links, all ten locales at 320px", async ({ page, browser, request }) => {
  test.setTimeout(120_000);
  const noScript = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3000" });
  const fallback = await noScript.newPage();
  await fallback.goto("/pricing");
  await expect(fallback.getByTestId("pack-buy")).toHaveAttribute("href", "/create");
  for (const count of [10, 50]) {
    await expect(fallback.getByTestId(`pack-fallback-${count}`)).toBeVisible();
    await expect(fallback.getByTestId(`pack-fallback-${count}`)).toHaveAttribute("href", `/packs#pack_${count}`);
  }
  // Use the server response to prove both fallback links are genuine anchors.
  const html = await (await request.get("/pricing")).text();
  for (const href of ["/create", "/packs#pack_10", "/packs#pack_50", "/terms", "/refund-policy", "/privacy", "/support#write", "/codex"]) expect(html).toContain(`href="${href}"`);
  await noScript.close();
  await page.setViewportSize({ width: 320, height: 800 });
  for (const locale of LOCALES) {
    await page.goto(`${locale === "en" ? "" : `/${locale}`}/pricing`);
    await dismissCookies(page);
    await expect(page.getByTestId("pack-buy")).toContainText(formatPrice(locale, SKUS.permanent_single.amount));
    for (const count of [10, 50] as const) {
      await page.getByTestId(`pack-choice-${count}`).check();
      await expect(page.getByTestId("pack-buy")).toContainText(formatPrice(locale, SKUS[`pack_${count}`].amount));
    }
    await page.getByTestId("plan-more-toggle-agency").click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await openSubscriptionSheet(page, "agency");
    expect(await page.getByTestId("plan-sheet").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.getByTestId("plan-close").click();
    await openSheet(page.getByTestId("partner-open"), page.getByTestId("partner-sheet"));
    expect(await page.getByTestId("partner-sheet").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.getByTestId("partner-close").click();
  }
});

test("Pricing: real server checkout amount, required consent, cancellation and Partner signup", async ({ page, request }, info) => {
  test.setTimeout(120_000);
  localDb(); // Only the existing local Supabase and fake Stripe can receive writes.
  expect(process.env.STRIPE_API_BASE).toBe(FAKE_STRIPE);
  await page.goto("/pricing");
  await dismissCookies(page);
  for (const [plan, period] of [["business", "yearly"], ["agency", "monthly"]] as const) {
    await page.getByTestId(`billing-period-${period}`).click();
    await openSubscriptionSheet(page, plan);
    const price = SUBSCRIPTION_PRICES[plan][period].amount;
    await expect(page.getByTestId("plan-sheet-price")).toHaveText(formatPrice("en", price));
    const consent = page.getByTestId(`subscription-consent-${plan}`);
    const buy = page.getByTestId(`subscribe-${plan}`);
    await buy.click();
    expect(await consent.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    await expect(page).toHaveURL(/\/pricing(?:\?canceled=1)?$/);
    await consent.evaluate((el: HTMLInputElement) => { el.required = false; });
    await buy.click();
    await expect(page.getByTestId(`subscription-error-${plan}`)).toBeVisible();
    await expect(page.getByTestId("plan-sheet")).toBeVisible();
    await captureC27(page, `prices-${plan}-consent-error`);
    await consent.check();
    await buy.click();
    await expect(page.getByTestId("fake-email")).toBeVisible();
    const id = new URL(page.url()).pathname.split("/").pop()!;
    const response = await request.get(`${FAKE_STRIPE}/__sessions/by-id?id=${encodeURIComponent(id)}`);
    expect(response.ok()).toBe(true);
    const session = await response.json();
    expect(session).toMatchObject({ amount_total: price, mode: "subscription", livemode: false, metadata: { plan, period, immediate_start_consent_at: expect.any(String), terms_version: expect.any(String) } });
    expect(new URL(session.cancel_url).pathname + new URL(session.cancel_url).search).toBe("/pricing?canceled=1");
    // The local Stripe double has no Cancel button; follow the actual session's return URL.
    await page.goto(session.cancel_url);
    await expect(page.getByTestId("canceled-notice")).toBeVisible();
    await captureC27(page, `prices-${plan}-canceled`);
  }
  const email = uniqueEmail(`pricing-partner-${info.project.name}`);
  await openSheet(page.getByTestId("partner-open"), page.getByTestId("partner-sheet"));
  await page.getByTestId("partner-waitlist-email").fill(email);
  await page.getByTestId("partner-company").fill("Example print shop");
  await page.getByTestId("partner-submit").click();
  await expect(page.getByTestId("partner-joined")).toContainText(email);
  await captureC27(page, "prices-partner-joined");
  const { data, error } = await localDb().from("waitlist_signups").select("email,plan,company").eq("email", email).single();
  expect(error).toBeNull();
  expect(data).toMatchObject({ email, plan: "partner", company: "Example print shop" });
});
