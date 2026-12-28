import { expect, test } from "@playwright/test";

for (const [path, field, design, close] of [
  ["/", "free-link", "free-design", "free-design-close"],
  ["/create", "create-destination", "create-design-row", "create-design-close"],
] as const) {
  test(`the tortoise shell does not cut a code with a text frame on ${path}`, async ({ page }, info) => {
    if (info.project.name === "mobile") await page.setViewportSize({ width: 393, height: 850 });
    await page.goto(path);
    await page.getByTestId("cookie-reject").click();
    await page.getByTestId(field).fill("https://example.com/letter");
    await page.getByTestId(design).click();
    await page.getByTestId("style-logo").click();
    await page.getByTestId("style-more-settings").click();
    await page.getByTestId("style-frame-toggle").check();
    await page.getByTestId("style-frame-text").fill("Напиши письмо в будущее");
    await page.getByTestId(close).click();

    const shell = page.getByTestId("turtle-shell");
    await expect(shell.locator("img")).toBeVisible();
    const cut = await shell.evaluate((box) => {
      const style = getComputedStyle(box);
      const border = parseFloat(style.borderTopWidth);
      const radius = parseFloat(style.borderTopLeftRadius) - border;
      const outer = box.getBoundingClientRect();
      const picture = box.querySelector("img")!.getBoundingClientRect();
      const inner = { left: outer.left + border, right: outer.right - border, top: outer.top + border, bottom: outer.bottom - border };
      // How far each corner of the picture sticks out of the round corner of the shell.
      return [picture.left - inner.left, inner.right - picture.right].flatMap((x) =>
        [picture.top - inner.top, inner.bottom - picture.bottom].map((y) => Math.hypot(Math.max(radius - x, 0), Math.max(radius - y, 0)) - radius));
    });
    for (const out of cut) expect(out).toBeLessThanOrEqual(0);
    await info.attach(`turtle-frame-${path === "/" ? "home" : "create"}`, { body: await shell.locator("xpath=../..").screenshot(), contentType: "image/png" });
  });
}
