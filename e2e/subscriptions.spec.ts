import { expect, test } from "@playwright/test";
import { signInBuyer, uniqueEmail } from "./helpers";
import { openAccountMenu, openSheet, openSubscriptionSheet } from "./helpers";
import { DEFAULT_PLANS } from "@/modules/entitlements";
import { planFeatures, prominentFeatureKeys, subscriptionDateKey, subscriptionStatusLabel } from "@/app/[lang]/pricing/plans";
import en from "@/messages/pricing/en";

const FAKE_STRIPE = "http://localhost:12111";

for (const flow of [
  { plan: "business", period: "yearly", locale: "", amount: 29000, name: "Business" },
  { plan: "agency", period: "monthly", locale: "/de", amount: 9900, name: "Agency" },
] as const) {
  test(`subscription checkout: ${flow.plan} ${flow.period}`, async ({ page, request, context }, info) => {
    const email = uniqueEmail(`subscription-${flow.plan}-${info.project.name}`);
    const pricing = `${flow.locale}/pricing`;
    await page.goto(pricing);
    await expect(page.getByTestId("billing-period-yearly")).toHaveAttribute("aria-pressed", "true");
    await openSheet(page.getByTestId("partner-open"), page.getByTestId("partner-sheet"));
    await expect(page.getByTestId("partner-contact")).toHaveAttribute("href", /\/support#write$/);
    await expect(page.getByTestId("partner-waitlist-email")).toBeVisible();
    await page.getByTestId("partner-close").click();
    if (flow.period === "monthly") await page.getByTestId("billing-period-monthly").click();
    await expect(page.getByTestId(`billing-period-${flow.period}`)).toHaveAttribute("aria-pressed", "true");

    await openSubscriptionSheet(page, flow.plan);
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
      locale: flow.locale.slice(1) || "en", // the payment page speaks the language of the pricing page
      metadata: { locale: flow.locale.slice(1) || "en", plan: flow.plan, period: flow.period, kind: "subscription", terms_version: expect.any(String) },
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
    await openAccountMenu(page);
    const card = page.getByTestId("subscription-card");
    await expect(card).toHaveAttribute("data-plan", flow.plan);
    await expect(card).toHaveAttribute("data-status", "active");
    await page.getByTestId("manage-subscription").click();
    await expect(page.getByTestId("plan-page")).toHaveAttribute("data-plan", flow.plan);
    await page.getByTestId("plan-change").click();
    await expect(page.getByTestId("fake-portal")).toBeVisible();

    // Existing subscribers go straight to the portal, not a second paid checkout.
    await page.goto(pricing);
    await openSubscriptionSheet(page, flow.plan);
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
    expect(prominentFeatureKeys(plan, features)).toEqual(["included", plan === "agency" ? "clients" : "bulk", "teamSeats"]);
    const liveFeatures = planFeatures(plan, "en", en.subs, { customDomain: true });
    expect(prominentFeatureKeys(plan, liveFeatures)).toEqual(["included", plan === "agency" ? "clients" : "customDomain", "teamSeats"]);
    expect(liveFeatures).toContainEqual({ key: "customDomain", text: en.subs.features.customDomain });
    expect(features[0].text).toBe(`${limits.includedCodesPerMonth} new permanent codes every month, yours to keep`);
    expect(features).toContainEqual({ key: "teamSeats", text: `Up to ${limits.teamSeats} people, including the owner` });
    expect(features).toContainEqual({ key: "brandKits", text: `Up to ${limits.brandKits} saved brand kits` });
    expect(features).toContainEqual({ key: "stats", text: en.subs.features.stats });
    expect(features).toContainEqual({ key: "fullExport", text: en.subs.features.fullExport });
    expect(features).toContainEqual({ key: "customDomain", text: "Your own domain on your codes — Coming in 2027", coming: true });
    // The page lists only what a buyer gets today.
    expect(liveFeatures.filter(row => row.coming)).toEqual([]);
    if (plan === "agency") {
      expect(features).toContainEqual({ key: "api", text: `${new Intl.NumberFormat("en").format(limits.apiRequestsPerDay)} API requests per day` });
      expect(features).toContainEqual({ key: "noBranding", text: en.subs.features.noBranding });
      expect(features).toContainEqual({ key: "clients", text: `Up to ${limits.clientWorkspaces} client workspaces` });
    }
  }
  expect(subscriptionDateKey("active", false)).toBe("renews");
  expect(subscriptionDateKey("active", true)).toBe("ends");
  expect(subscriptionDateKey("canceled", false)).toBe("periodEnd");
  expect(subscriptionStatusLabel("past_due", en.subscription.statuses)).toBe("Payment past due");
  expect(subscriptionStatusLabel("unexpected", en.subscription.statuses)).toBe("Status unavailable");
});
