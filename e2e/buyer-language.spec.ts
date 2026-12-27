import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { openDashboardCard, openSheet, closeDialog, openAccountMenu, signInEmailFor, signInLinkFor, uniqueEmail } from "./helpers";

const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

/** A buyer who chose a language keeps it: errors, payment, sign-in, dashboard, sign-out. */
test("a Ukrainian buyer stays in Ukrainian from the first error to sign-out", async ({ page, request }, info) => {
  test.slow();
  const email = uniqueEmail(`language-${info.project.name}`);
  await page.goto("/uk/create");
  const destination = page.locator('input[name="destination"]');
  const submit = page.locator('main form button[type="submit"]');
  await destination.fill("yourcafe");
  await page.locator('input[name="consent"]').check();
  await submit.click();
  await expect(page.locator("#destination-help")).toContainText("Введіть повну адресу");
  // One mistake in the link must not untick the consent box.
  await expect(page.locator('input[name="consent"]')).toBeChecked();
  await destination.fill("https://example.com/menu");
  await page.getByTestId("create-name-row").click();
  await page.locator('input[name="name"]').fill("Меню");
  await submit.click();
  await expect(page.getByTestId("fake-pay")).toBeVisible();

  // Canceling the payment keeps what was typed; consent is asked again.
  await page.goto("/uk/create?canceled=1");
  await expect(page.locator("main")).toContainText("Оплату скасовано");
  await expect(destination).toHaveValue("https://example.com/menu");
  await expect(page.locator('input[name="name"]')).toHaveValue("Меню");
  await expect(page.locator('input[name="consent"]')).not.toBeChecked();
  await page.locator('input[name="consent"]').check();
  await submit.click();

  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("code-ready")).toBeVisible();
  // No webhook here: the success page alone must send the purchase email.
  await expect
    .poll(async () => (await db().from("orders").select("purchase_email_sent_at").eq("email", email).single()).data?.purchase_email_sent_at)
    .toBeTruthy();
  const purchase = await (await request.get(`http://localhost:12111/__emails/latest?to=${encodeURIComponent(email)}&kind=purchase`)).json();
  expect(purchase.subject).toContain("Ваш постійний QR-код готовий");
  expect(purchase.html).toContain('lang="uk"');
  await expect(page.getByTestId("done-download")).toHaveText("Завантажити");
  await openSheet(page.getByTestId("done-download"), page.getByTestId("done-download-sheet"));
  await expect(page.getByTestId("download-png")).toContainText("Зображення для екранів і принтерів");
  await page.getByTestId("done-download-close").click();
  await page.getByTestId("open-dashboard").click();
  await expect(page.getByTestId("login-email")).toHaveCount(1);
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("login-sent")).toBeVisible();
  const link = await signInLinkFor(request, email);
  const signIn = await signInEmailFor(request, email);
  expect(signIn.Subject).toBe("Lifetime QR Code: login");
  expect(signIn.HTML).toContain("Увійдіть у Lifetime QR Code");
  expect(signIn.HTML).not.toContain("Your sign-in link");
  await page.goto(link);
  await expect(page).toHaveURL(/\/uk\/dashboard/);

  const row = page.getByTestId("code-card");
  const card = await openDashboardCard(row);
  await card.getByTestId("edit-code").click();
  await card.getByTestId("code-destination").fill("http://example.com");
  await card.getByTestId("save-code").click();
  await expect(card.getByTestId("save-status")).toContainText("Використайте захищену адресу");
  await closeDialog(page, "code-edit-sheet");
  await page.goto("/uk/dashboard");
  await openAccountMenu(page);
  await page.getByTestId("sign-out").click();
  await expect(page).toHaveURL(/\/uk$/);

  await page.goto(`/auth/callback?next=${encodeURIComponent("/uk/dashboard")}`);
  await expect(page).toHaveURL(/\/uk\/login\?error=link/);
});

test("prices fit on tablets and long headings on small phones", async ({ page }) => {
  for (const [width, path] of [[768, "/uk/pricing"], [820, "/pl/pricing"], [768, "/nl/pricing"], [320, "/de/phone-qr-code-generator"], [320, "/de/qr-code-for-events"]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${path} at ${width}`).toBe(true);
  }
});

test("a person who scans sees messages in the language of their phone", async ({ request }) => {
  const scan = (language: string) => request.get("/qr/doesnotexist1", { headers: { "Accept-Language": language }, maxRedirects: 0 });
  const german = await scan("de-AT,de;q=0.9,en;q=0.5");
  expect(german.status()).toBe(404);
  expect(await german.text()).toContain("QR-Code nicht gefunden");
  expect(await (await scan("ja")).text()).toContain("QR code not found");
});

test("the cookie banner leaves most of a phone screen free and keeps equal choices", async ({ page }) => {
  for (const [width, height, path] of [[360, 740, "/uk"], [320, 640, "/de"], [390, 844, "/fr"]] as const) {
    await page.context().clearCookies();
    await page.setViewportSize({ width, height });
    await page.goto(path);
    const reject = page.getByTestId("cookie-reject");
    await expect(reject).toBeVisible();
    const banner = (await page.locator('section[aria-labelledby="cookie-title"]').boundingBox())!;
    expect(banner.height / height, `${path} at ${width}`).toBeLessThan(0.34);
    const accept = (await reject.locator("xpath=preceding-sibling::button").boundingBox())!;
    const other = (await reject.boundingBox())!;
    expect(Math.abs(accept.width - other.width)).toBeLessThan(1);
    expect(accept.height).toBe(other.height);
  }
});
