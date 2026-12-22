import { expect, test } from "@playwright/test";

// e2e runs without SUPPORT_EMAIL or with a test value, so match any address of ours, not one.
const ADDRESS = /mailto:(?!\?)|admin@axo\.ie|support@/i;
const PAGES = ["/", "/support", "/pricing", "/terms", "/privacy", "/refund-policy", "/dpa", "/de/support", "/it/support", "/pt/support", "/nl/support"];

test("the support address is in no page source, structured data or script", async ({ request }) => {
  const scripts = new Set<string>();
  for (const path of PAGES) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toMatch(ADDRESS);
    for (const [, src] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.js[^"]*)"/g)) scripts.add(src);
  }
  expect(scripts.size).toBeGreaterThan(0);
  for (const src of scripts) {
    expect(await (await request.get(src)).text(), src).not.toMatch(/admin@axo\.ie|support@/i);
  }
});

test("a person gets the address with one press, by keyboard too", async ({ page }) => {
  await page.goto("/support");
  await page.getByTestId("write-email-show").focus();
  await page.keyboard.press("Enter");
  const address = page.getByTestId("write-email");
  await expect(address).toHaveAttribute("href", /^mailto:[^@?]+@[^?]+\?subject=/);
  await expect(address).toBeFocused();

  await page.goto("/terms");
  await page.getByTestId("legal-email-show").click();
  await expect(page.getByTestId("legal-email")).toHaveAttribute("href", /^mailto:[^@]+@/);
});

test("a lost connection shows a message and the button stays", async ({ page }) => {
  await page.goto("/support");
  await page.route("**/support", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.getByTestId("write-email-show").click();
  await expect(page.getByTestId("write-email-status")).toHaveText("The address did not load. Please try again.");
  await expect(page.getByTestId("write-email-show")).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, id } of [{ path: "/support", id: "report-email" }, { path: "/de/support", id: "write-email" }, { path: "/privacy", id: "legal-email" }]) {
    test(`the button works on ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.getByTestId(`${id}-show`).click();
      await expect(page.getByTestId(id)).toHaveAttribute("href", /^mailto:[^@]+@/);
    });
  }
});
