import { expect, test, type BrowserContext } from "@playwright/test";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { uniqueEmail } from "./helpers";
import { DEFAULT_PLANS } from "@/modules/entitlements";
import { planFeatures, subscriptionDateKey, subscriptionStatusLabel } from "@/app/[lang]/pricing/plans";
import en from "@/messages/pricing/en";

const FAKE_STRIPE = "http://localhost:12111";

/** Sign in a test buyer via local Supabase, without coupling this checkout test
 * to unrelated login form selectors. Never use a real Supabase project. */
async function signInBuyer(context: BrowserContext, email: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const result = await admin.auth.admin.generateLink({ type: "magiclink", email });
  expect(result.error).toBeNull();
  if (!result.data.properties) throw new Error("local magic link missing");
  const cookies = new Map<string, { name: string; value: string; options: CookieOptions }>();
  const supabase = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => [...cookies.values()],
      setAll: (list) => { for (const cookie of list) cookies.set(cookie.name, cookie); },
    },
  });
  const verified = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: result.data.properties.hashed_token });
  expect(verified.error).toBeNull();
  expect(verified.data.session).not.toBeNull();
  await context.addCookies([...cookies.values()].filter((cookie) => cookie.value).map(({ name, value }) => ({
    name, value, url: "http://localhost:3000",
  })));
}

for (const flow of [
  { plan: "business", period: "yearly", locale: "", amount: 29000, name: "Business" },
  { plan: "agency", period: "monthly", locale: "/de", amount: 9900, name: "Agency" },
] as const) {
  test(`subscription checkout: ${flow.plan} ${flow.period}`, async ({ page, request, context }, info) => {
    const email = uniqueEmail(`subscription-${flow.plan}-${info.project.name}`);
    const pricing = `${flow.locale}/pricing`;
    await page.goto(pricing);
    await expect(page.getByTestId("billing-period-yearly")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("partner-contact")).toHaveAttribute("href", /\/support#write$/);
    await expect(page.getByTestId("partner-waitlist-email")).toBeVisible();
    if (flow.period === "monthly") await page.getByTestId("billing-period-monthly").click();
    await expect(page.getByTestId(`billing-period-${flow.period}`)).toHaveAttribute("aria-pressed", "true");

    const checkbox = page.getByTestId(`subscription-consent-${flow.plan}`);
    const buy = page.getByTestId(`subscribe-${flow.plan}`);
    await expect(checkbox).not.toBeChecked();
    // Native required validation prevents entering checkout without consent.
    await buy.click();
    expect(await checkbox.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    await expect(page).toHaveURL(new RegExp(`${pricing}$`));
    // Bypass browser validation: server must independently require consent.
    await checkbox.evaluate((el: HTMLInputElement) => { el.required = false; });
    await buy.click();
    await expect(page.getByTestId(`subscription-error-${flow.plan}`)).toBeVisible();

    await checkbox.check();
    await buy.click();
    await expect(page.getByTestId("fake-email")).toBeVisible();
    const id = new URL(page.url()).pathname.split("/").pop()!;
    const sessionResponse = await request.get(`${FAKE_STRIPE}/__sessions/by-id?id=${encodeURIComponent(id)}`);
    expect(sessionResponse.ok()).toBe(true);
    const session = await sessionResponse.json();
    expect(session).toMatchObject({
      mode: "subscription", livemode: false, amount_total: flow.amount,
      metadata: { plan: flow.plan, period: flow.period, kind: "subscription", terms_version: expect.any(String) },
      test_price: { lookup_key: `ltqr_${flow.plan}_${flow.period}_eur` },
    });
    expect(session.metadata.terms_accepted_at).toBeTruthy();
    expect(session.metadata.immediate_start_consent_at).toBe(session.metadata.terms_accepted_at);
    expect(session.test_subscription_metadata).toMatchObject(session.metadata);
    expect(new URL(session.success_url).pathname).toBe(`${pricing}/done`);
    expect(new URL(session.cancel_url).pathname + new URL(session.cancel_url).search).toBe(`${pricing}?canceled=1`);

    await page.getByTestId("fake-email").fill(email);
    await page.getByTestId("fake-pay").click();
    const ready = page.getByTestId("subscription-ready");
    await expect(ready).toHaveAttribute("data-plan", flow.plan);
    await expect(ready).toHaveAttribute("data-period", flow.period);
    await expect(page.getByTestId("subscription-done-plan")).toHaveText(flow.name);
    await expect(page.getByTestId("subscription-renewal-date")).not.toBeEmpty();
    await expect(page.getByTestId("subscription-my-codes")).toHaveAttribute("href", `${flow.locale}/dashboard`);

    await signInBuyer(context, email);
    await page.goto(`${flow.locale}/dashboard`);
    const card = page.getByTestId("subscription-card");
    await expect(card).toHaveAttribute("data-plan", flow.plan);
    await expect(card).toHaveAttribute("data-status", "active");
    await page.getByTestId("manage-subscription").click();
    await expect(page.getByTestId("fake-portal")).toBeVisible();

    // Existing subscribers go straight to the portal, not a second paid checkout.
    await page.goto(pricing);
    await page.getByTestId(`subscription-consent-${flow.plan}`).check();
    await page.getByTestId(`subscribe-${flow.plan}`).click();
    await expect(page.getByTestId("fake-portal")).toBeVisible();
  });
}

test("unfulfilled session stays in the processing state", async ({ page }) => {
  await page.goto("/pricing/done?session_id=cs_test_not_found");
  await expect(page.getByTestId("subscription-processing")).toBeVisible();
  await expect(page.getByTestId("subscription-check-again")).toHaveAttribute("href", "/pricing/done?session_id=cs_test_not_found");
  await expect(page.getByTestId("subscription-ready")).toHaveCount(0);
});

// Pure presentation assertions: no browser or Stripe calls in this test.
test("plan presentation uses entitlement limits and honest availability", () => {
  for (const plan of ["business", "agency"] as const) {
    const limits = DEFAULT_PLANS[plan].limits;
    const features = planFeatures(plan, "en", en.subs);
    expect(features[0].text).toBe(`${limits.includedCodesPerMonth} new permanent codes every month, yours to keep`);
    expect(features).toContainEqual({ text: `Up to ${limits.teamSeats} people, including the owner — Coming soon`, coming: true });
    expect(features).toContainEqual({ text: `Up to ${limits.brandKits} saved brand kits` });
    expect(features).toContainEqual({ text: en.subs.features.stats });
    expect(features).toContainEqual({ text: en.subs.features.fullExport });
    expect(features).toContainEqual({ text: "Your own domain on your codes — Coming in 2027", coming: true });
    if (plan === "agency") {
      expect(features).toContainEqual({ text: `${new Intl.NumberFormat("en").format(limits.apiRequestsPerDay)} API requests per day` });
      expect(features).toContainEqual({ text: `Up to ${limits.clientWorkspaces} client workspaces — Coming soon`, coming: true });
      expect(features).toContainEqual({ text: "White-label domain — Coming in 2027", coming: true });
    }
  }
  expect(subscriptionDateKey("active", false)).toBe("renews");
  expect(subscriptionDateKey("active", true)).toBe("ends");
  expect(subscriptionDateKey("canceled", false)).toBe("periodEnd");
  expect(subscriptionStatusLabel("past_due", en.subscription.statuses)).toBe("Payment past due");
  expect(subscriptionStatusLabel("unexpected", en.subscription.statuses)).toBe("Status unavailable");
});
