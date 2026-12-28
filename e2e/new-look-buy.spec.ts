import { expect, test, type Page, type APIRequestContext } from "@playwright/test";
import { SKUS } from "../modules/billing";
import { captureC27, dismissCookies, businessBuyer } from "./new-look-c27-helpers";
import { localDb, signInBuyer, uniqueEmail } from "./helpers";

test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

async function visit(page: Page, path: string, marker: string) {
  await page.goto(path);
  await expect(page.getByTestId(marker)).toBeVisible();
  await dismissCookies(page);
}

async function currentSession(page: Page, request: APIRequestContext) {
  await expect(page.getByTestId("fake-pay")).toBeVisible();
  const url = new URL(page.url());
  expect(url.origin).toBe("http://localhost:12111");
  const res = await request.get(`${url.origin}/__sessions/by-id?id=${url.pathname.split("/").pop()}`);
  expect(res.ok()).toBe(true);
  return res.json();
}

test("C-34 public states: errors, native pack choices, keyboard and sheets", async ({ page }) => {
  test.slow();
  await visit(page, "/login?email=buyer%40example.com&next=%2Fpacks&error=expired", "login-email");
  await expect(page.getByTestId("login-email")).toHaveValue("buyer@example.com");
  await expect(page.getByTestId("login-next")).toHaveValue("/packs");
  await expect(page.getByTestId("login-expired")).toBeVisible();
  await captureC27(page, "login-expired");
  await page.getByTestId("login-email").fill("bad");
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("login-email")).toHaveAttribute("aria-invalid", "true");
  await captureC27(page, "login-invalid");

  await visit(page, "/create", "create-destination");
  await captureC27(page, "create-website");
  await page.getByTestId("create-destination").fill("http://example.com");
  await page.getByTestId("create-consent").check();
  await page.getByTestId("create-checkout").click();
  await expect(page.getByTestId("create-destination")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByTestId("create-consent")).toBeChecked();
  await expect(page.getByTestId("create-destination")).toHaveAttribute("aria-describedby", "destination-help");
  await captureC27(page, "create-invalid");
  await page.getByTestId("create-kind-picker").click();
  await captureC27(page, "create-kinds");
  await page.getByTestId("create-kind-wifi").click();
  await expect(page.getByTestId("free-wifi-ssid")).toBeFocused();
  // The message was about the website link, so it does not follow to another kind.
  await expect(page.getByTestId("paid-content-help")).not.toHaveClass(/text-alert/);
  await page.getByTestId("create-name-row").click();
  await captureC27(page, "create-wifi-name");
  await page.getByTestId("create-design-row").click();
  await page.getByTestId("style-rounded").click();
  await page.getByTestId("style-more-settings").click();
  await page.getByTestId("style-frame-toggle").check();
  await captureC27(page, "create-design");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("create-design-row")).toBeFocused();

  await visit(page, "/packs", "pack-option-pack_10");
  await expect(page.getByTestId("pack-option-pack_10")).toBeChecked();
  await captureC27(page, "packs-10");
  for (const sku of ["pack_10", "pack_50"]) {
    if (sku === "pack_50") await page.getByTestId("pack-option-pack_50").check();
    await expect(page.getByTestId(`pack-consent-${sku}`)).not.toBeChecked();
    await page.getByTestId(`pack-checkout-${sku}`).click();
    await expect(page.getByTestId("pack-error")).toBeVisible();
    await expect(page.getByTestId(`pack-consent-${sku}`)).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveURL(/\/packs$/);
    await captureC27(page, `packs-error-${sku}`);
  }
  await page.getByTestId("pack-consent-pack_50").check();
  await page.getByTestId("pack-option-pack_10").check();
  await expect(page.getByTestId("pack-error")).toHaveCount(0);
  await expect(page.getByTestId("pack-consent-pack_10")).toBeChecked();
  await visit(page, "/create?sku=pack_50", "pack-option-pack_50");
  await expect(page.getByTestId("pack-option-pack_50")).toBeChecked();
  await expect(page.getByTestId("pack-checkout-pack_50")).toContainText("690");
  await captureC27(page, "packs-50");
});

test("C-34 narrow pages in all ten languages", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 320, height: 800 });
  for (const lang of ["", "de", "es", "fr", "it", "nl", "pl", "pt", "tr", "uk"]) {
    for (const [path, marker] of [["login", "login-email"], ["create", "create-destination"], ["packs", "pack-option-pack_10"]]) {
      await visit(page, `/${lang ? lang + "/" : ""}${path}`, marker);
      await captureC27(page, `${lang || "en"}-${path}-320`);
    }
  }
});

test("C-34 website and Wi-Fi with names and design, canceled draft and paid codes", async ({ page, context, request }) => {
  test.setTimeout(180_000);
  const db = localDb();
  expect(process.env.STRIPE_API_BASE).toBe("http://localhost:12111");
  const email = uniqueEmail("c34");
  for (const kind of ["website", "wifi"]) {
    await visit(page, "/create", "create-destination");
    const name = `C34 ${kind}`;
    if (kind === "website") await page.getByTestId("create-destination").fill("https://example.com/c34");
    else {
      await page.getByTestId("create-kind-picker").click();
      await page.getByTestId("create-kind-wifi").click();
      await page.getByTestId("free-wifi-ssid").fill("C34 WiFi");
      await page.getByTestId("free-wifi-password").fill("test-password");
    }
    await page.getByTestId("create-name-row").click();
    await page.getByTestId("create-name").fill(name);
    await page.getByTestId("create-design-row").click();
    await page.getByTestId("style-rounded").click();
    await page.getByTestId("style-more-settings").click();
    await page.getByTestId("style-frame-toggle").check();
    await page.getByTestId("style-frame-text").fill("SCAN");
    await page.getByTestId("create-design-close").click();
    await page.getByTestId("create-consent").check();
    await page.getByTestId("create-checkout").click();
    const canceled = await currentSession(page, request);
    expect(canceled.metadata.sku).toBe("permanent_single");
    expect(canceled.amount_total).toBe(SKUS.permanent_single.amount);
    await page.goto(canceled.cancel_url);
    await expect(page.getByTestId("create-name")).toBeVisible();
    await expect(page.getByTestId("create-name")).toHaveValue(name);
    await expect(page.getByTestId("create-consent")).not.toBeChecked();
    if (kind === "website") await expect(page.getByTestId("create-destination")).toHaveValue("https://example.com/c34");
    else {
      await expect(page.getByTestId("free-wifi-ssid")).toHaveValue("C34 WiFi");
      await expect(page.getByTestId("free-wifi-password")).toHaveValue("test-password");
    }
    await page.getByTestId("create-design-row").click();
    await page.getByTestId("style-more-settings").click();
    await expect(page.getByTestId("style-frame-toggle")).toBeChecked();
    await expect(page.getByTestId("style-frame-text")).toHaveValue("SCAN");
    await page.getByTestId("create-design-close").click();
    await captureC27(page, `canceled-${kind}`);
    await page.getByTestId("create-consent").check();
    await page.getByTestId("create-checkout").click();
    const session = await currentSession(page, request);
    expect(session.metadata.terms_version).toBeTruthy();
    expect(session.metadata.immediate_delivery_consent_at).toBeTruthy();
    const row = await db.from("codes").select("name,style,content_type").eq("id", session.metadata.code_id).single();
    expect(row.error).toBeNull();
    expect(row.data).toMatchObject({ name, content_type: kind === "website" ? "url" : kind, style: { frame: { text: "SCAN" } } });
    await page.getByTestId("fake-email").fill(email);
    await page.getByTestId("fake-pay").click();
    await expect(page.getByTestId("code-ready")).toBeVisible();
  }
  await signInBuyer(context, email);
  await page.goto("/dashboard");
  await expect(page.getByTestId("code-card")).toHaveCount(2);
  for (const kind of ["website", "wifi"]) await expect(page.getByTestId("code-card").filter({ hasText: `C34 ${kind}` })).toBeVisible();
});

test("C-34 keyboard pack checkout and sign-in reset", async ({ page, request }) => {
  test.slow();
  localDb();
  expect(process.env.STRIPE_API_BASE).toBe("http://localhost:12111");
  await visit(page, "/packs", "pack-option-pack_10");
  const first = page.getByTestId("pack-option-pack_10");
  for (let i = 0; i < 80 && !(await first.evaluate(node => node === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("pack-option-pack_50")).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("pack-consent-pack_50")).toBeFocused();
  await page.keyboard.press("Space");
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("no-review")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("pack-checkout-pack_50")).toBeFocused();
  await page.keyboard.press("Enter");
  const session = await currentSession(page, request);
  expect(session.metadata.sku).toBe("pack_50");
  expect(session.amount_total).toBe(SKUS.pack_50.amount);
  const email = uniqueEmail("c34-login");
  await visit(page, `/login?email=${encodeURIComponent(email)}&next=%2Fpacks`, "login-email");
  await expect(page.getByTestId("login-email")).toHaveValue(email);
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("login-sent")).toContainText(email);
  await captureC27(page, "login-sent");
  await page.getByTestId("login-again").click();
  await expect(page.getByTestId("login-email")).toHaveValue("");
  await expect(page.getByTestId("login-email")).toBeFocused();
  await expect(page.getByTestId("login-next")).toHaveValue("/packs");
  await captureC27(page, "login-again");
});

test("C-34 native checkout without JavaScript", async ({ browser, request }) => {
  test.slow();
  localDb();
  expect(process.env.STRIPE_API_BASE).toBe("http://localhost:12111");
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3000" });
  try {
    const page = await ctx.newPage();
    for (const sku of ["pack_10", "pack_50"] as const) {
      await page.goto("/packs");
      await page.getByTestId(`pack-option-${sku}`).check();
      await page.getByTestId("pack-consent-pack_10").check();
      await expect(page.getByTestId("pack-checkout-pack_10")).toHaveText("Buy a pack");
      await page.getByTestId("pack-checkout-pack_10").click();
      const session = await currentSession(page, request);
      expect(session.metadata.sku).toBe(sku);
      expect(session.amount_total).toBe(SKUS[sku].amount);
    }
    await page.goto("/create");
    await page.getByTestId("create-destination").filter({ visible: true }).fill("https://example.com/no-js");
    await page.getByTestId("create-consent").filter({ visible: true }).check();
    await page.getByTestId("create-checkout").filter({ visible: true }).click();
    expect((await currentSession(page, request)).metadata.sku).toBe("permanent_single");
  } finally {
    await ctx.close();
  }
});

test("C-34 credit buyer: balance, credit action and optional card checkout", async ({ page, context }) => {
  test.slow();
  const buyer = await businessBuyer(10);
  await signInBuyer(context, buyer.email);
  await visit(page, "/create", "create-use-credit");
  await expect(page.getByTestId("create-consent")).toBeHidden();
  await captureC27(page, "create-credit");
  await page.getByTestId("create-pay-instead").click();
  await expect(page.getByTestId("create-consent")).not.toBeChecked();
  await captureC27(page, "create-credit-pay");
  await visit(page, "/packs", "pack-option-pack_10");
  await captureC27(page, "packs-balance");
});
