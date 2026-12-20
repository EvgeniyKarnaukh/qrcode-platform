import { expect, test } from "@playwright/test";
import { page$ } from "./helpers";

// Full invite and transfer flows get their e2e with the team UI (C-10). Here: unknown,
// used or malformed links never reveal anything and never crash.
for (const kind of ["invite", "transfer"] as const) {
  test(`an unknown ${kind} link says it is no longer valid`, async ({ page }) => {
    const unknown = "A".repeat(43);
    await page.goto(page$(`/${kind}/${unknown}`));
    await expect(page.getByTestId(`${kind}-invalid`)).toBeVisible();
    await page.goto(page$(`/${kind}/not-a-token`));
    await expect(page.getByTestId(`${kind}-invalid`)).toBeVisible();
  });
}
