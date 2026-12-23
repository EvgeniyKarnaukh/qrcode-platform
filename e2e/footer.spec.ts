import { expect, test } from "@playwright/test";

test("the footer groups its links and shows the copyright and trademark notices", async ({ page, request }) => {
  await page.goto("/uk/pricing");
  const footer = page.locator("footer");
  await expect(footer.getByRole("heading", { level: 2 })).toHaveCount(3);
  await expect(footer).toContainText("© 2026 Axion Web Studio Limited");
  await expect(footer).toContainText("DENSO WAVE INCORPORATED");
  await expect(page.getByTestId("footer-licences")).toHaveAttribute("href", "/licenses.txt");

  const licences = await request.get("/licenses.txt");
  expect(licences.ok()).toBe(true);
  const text = await licences.text();
  for (const name of ["Inter", "Space Grotesk", "Next.js", "React", "uqr", "jsQR"]) expect(text).toContain(name);
});

test("nothing sticks out of a narrow phone around the tortoise and the footer", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/de/gs1-digital-link-generator"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
});
