import { openSubscriptionSheet } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { localDb, openSheet, signInBuyer, uniqueEmail } from "./helpers";
import { openAccountMenu } from "./helpers";

async function capture(page: Page, info: TestInfo, name: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await info.attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(n => n.target) })), name).toEqual([]);
}

test("Brand kits list, designer, rename, delete, limits and read-only", async ({ page, context, browser }, info) => {
  test.setTimeout(240_000);
  const width = info.project.name === "mobile" ? 360 : 1280;
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const db = localDb();
  const email = uniqueEmail(`kits-${info.project.name}`);
  const viewerEmail = uniqueEmail("kits-viewer");
  const owner = await db.auth.admin.createUser({ email, email_confirm: true });
  const viewer = await db.auth.admin.createUser({ email: viewerEmail, email_confirm: true });
  expect(owner.error).toBeNull(); expect(viewer.error).toBeNull();
  const ownerId = owner.data.user!.id;
  await page.goto("/pricing");
  await page.getByTestId("cookie-reject").click();
  await openSubscriptionSheet(page, "agency");
  await page.getByTestId("subscription-consent-agency").check();
  await page.getByTestId("subscribe-agency").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toHaveAttribute("data-plan", "agency");
  await signInBuyer(context, email);
  await page.goto("/dashboard/brand-kits");
  await expect(page.getByTestId("brand-kit-usage")).toContainText("0 of 50");
  await capture(page, info, "kits-empty");
  const create = async () => {
    await page.getByTestId("brand-kit-new").click();
    await expect(page.getByTestId("brand-kit-create-form")).toBeVisible();
    await expect(page).toHaveURL(/\?new=1$/);
  };
  await create();
  await capture(page, info, "kit-new");
  await page.goBack();
  await expect(page.getByTestId("brand-kit-new")).toBeVisible();
  await create();
  await page.getByTestId("style-logo").click();
  await page.getByTestId("kit-color-teal").click();
  await expect(page.getByTestId("kit-color-teal")).toHaveAttribute("aria-pressed", "true");
  await page.getByTestId("kit-logo").click();
  await page.getByTestId("style-logo-star").click();
  await page.getByTestId("logo-upload").setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
  await expect(page.getByTestId("brand-kit-create-form")).toContainText("We could not read this image");
  await capture(page, info, "kit-logo-error");
  // Choosing a real embedded preset logo dismisses a failed upload.
  await page.getByTestId("style-logo-star").click();
  await page.getByTestId("kit-frame").click();
  await page.getByTestId("style-frame-toggle").check();
  await page.getByTestId("style-frame-text").fill("MENU");
  await page.getByTestId("style-more-settings").click();
  await page.getByTestId("style-background").fill("#0b6b66");
  await expect(page.getByTestId("brand-kit-create-form")).toContainText("These colours are too close");
  await capture(page, info, "kit-warning");
  await page.getByTestId("style-background").fill("#ffffff");
  await page.getByTestId("brand-kit-name").fill("Harbour Café");
  await page.getByTestId("brand-kit-create").click();
  await expect(page).toHaveURL(/\/dashboard\/brand-kits$/);
  await expect(page.getByTestId("kits-status")).toContainText("Brand kit saved");
  await expect(page.getByTestId("brand-kit-title")).toHaveText("Harbour Café");
  const row = await db.from("brand_kits").select("id,style").eq("account_id", ownerId).single();
  expect(row.error).toBeNull();
  expect(row.data!.style).toMatchObject({ foreground: "#0B6B66", logo: { kind: "preset", id: "star" }, frame: { text: "MENU" } });
  await capture(page, info, "kit-list");
  const trigger = page.getByTestId("brand-kit-open");
  const sheet = page.getByTestId("brand-kit-sheet");
  await openSheet(trigger, sheet);
  await capture(page, info, "kit-open");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await openSheet(trigger, sheet);
  await openSheet(page.getByTestId("brand-kit-open-rename"), page.getByTestId("brand-kit-rename-sheet"));
  await expect(page.getByTestId("brand-kit-rename-name")).toBeFocused();
  await capture(page, info, "kit-rename");
  const longName = "VeryLongBrandNameWithoutSpaces".repeat(2).slice(0, 60);
  await page.getByTestId("brand-kit-rename-name").fill(longName);
  await page.getByTestId("brand-kit-rename").click();
  await expect(page.getByTestId("brand-kit-title")).toHaveText(longName);
  await expect(page.getByTestId("kits-status")).toContainText("renamed");
  for (const lang of ["de", "uk"]) {
    await page.goto(`/${lang}/dashboard/brand-kits?new=1`);
    await expect(page.getByTestId("brand-kit-create-form")).toBeVisible();
    await capture(page, info, `kit-new-${lang}`);
    await page.goto(`/${lang}/dashboard/brand-kits`);
    await expect(trigger).toBeVisible();
    await capture(page, info, `kit-list-${lang}`);
  }
  await page.goto("/dashboard/brand-kits");
  await openSheet(trigger, sheet);
  const question = page.getByTestId("brand-kit-delete-question");
  await openSheet(page.getByTestId("brand-kit-delete"), question);
  await expect(page.getByTestId("brand-kit-delete-keep")).toBeFocused();
  await capture(page, info, "kit-delete");
  await page.getByTestId("brand-kit-delete-keep").click();
  await expect(trigger).toBeFocused();
  await expect(page.getByTestId("brand-kit-row")).toHaveCount(1);

  expect((await db.from("team_members").insert({ account_id: ownerId, user_id: viewer.data.user!.id, email: viewerEmail, role: "viewer", accepted_at: new Date().toISOString() })).error).toBeNull();
  const otherContext = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width, height: 800 } });
  try {
    await signInBuyer(otherContext, viewerEmail);
    const other = await otherContext.newPage();
    await other.goto("/dashboard");
    if (await other.getByTestId("cookie-reject").isVisible()) await other.getByTestId("cookie-reject").click();
    await openAccountMenu(other);
    await other.getByTestId("account-switcher").selectOption(ownerId);
    await other.getByTestId("switch-account").click();
    await expect.poll(async () => (await otherContext.cookies()).find(c => c.name === "ltqr_account")?.value).toBe(ownerId);
    await other.goto("/dashboard/brand-kits?new=1");
    await expect(other.getByTestId("brand-kit-title")).toHaveText(longName);
    await expect(other.getByTestId("brand-kit-open")).toHaveCount(0);
    await expect(other.getByTestId("brand-kit-new")).toHaveCount(0);
    await capture(other, info, "kits-read-only");
  } finally { await otherContext.close(); }
  // Fill the Agency limit using its service-only boundary.
  for (let i = 0; i < 49; i++) expect((await db.rpc("create_brand_kit", { p_account: ownerId, p_name: `Kit ${i}`, p_style: row.data!.style, p_limit: 50 })).error).toBeNull();
  await page.goto("/dashboard/brand-kits?new=1");
  await expect(page.getByTestId("brand-kit-limit")).toBeVisible();
  await expect(page.getByTestId("brand-kit-new")).toHaveCount(0);
  await capture(page, info, "kits-limit");
  await openSheet(trigger.first(), sheet);
  await openSheet(page.getByTestId("brand-kit-delete"), question);
  await page.getByTestId("brand-kit-delete-yes").click();
  await expect(page.getByTestId("brand-kit-usage")).toContainText("49 of 50");
  await expect(page.getByTestId("kits-status")).toContainText("deleted");
});

test("Brand kits without a plan", async ({ page, context }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  const email = uniqueEmail("kits-no-plan");
  expect((await localDb().auth.admin.createUser({ email, email_confirm: true })).error).toBeNull();
  await signInBuyer(context, email);
  await page.goto("/dashboard/brand-kits?new=1");
  if (await page.getByTestId("cookie-reject").isVisible()) await page.getByTestId("cookie-reject").click();
  await expect(page.getByTestId("brand-kits-note")).toBeVisible();
  await expect(page.getByTestId("brand-kit-new")).toHaveCount(0);
  await capture(page, info, "kits-no-plan");
});

test("The kit list shows the kit the code wears, and the small picture is whole", async ({ page, context }, info) => {
  test.slow();
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  const db = localDb();
  const email = uniqueEmail(`kit-choice-${info.project.name}`);
  const owner = await db.auth.admin.createUser({ email, email_confirm: true });
  expect(owner.error).toBeNull();
  const ownerId = owner.data.user!.id;
  await page.goto("/pricing");
  await page.getByTestId("cookie-reject").click();
  await openSubscriptionSheet(page, "business");
  await page.getByTestId("subscription-consent-business").check();
  await page.getByTestId("subscribe-business").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toHaveAttribute("data-plan", "business");
  await signInBuyer(context, email);
  const look = (foreground: string, text: string) => ({ v: 1, modules: "dots", corners: "circle", foreground, background: "#FFFFFF", logo: null, frame: { text } });
  for (const [name, style] of [["Test 1", look("#1F4FA3", "SCAN ME")], ["Test 2", look("#A01F52", "MENU")]] as const)
    expect((await db.rpc("create_brand_kit", { p_account: ownerId, p_name: name, p_style: style, p_limit: 3 })).error).toBeNull();
  const code = await db.from("codes").insert({
    owner_id: ownerId, slug: `choice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, name: "Menu",
    destination: "https://example.com/menu", status: "active", paid_at: new Date().toISOString(), style: null,
  }).select("id").single();
  expect(code.error).toBeNull();

  const design = `/dashboard/codes/${code.data!.id}?design=1`;
  const chosen = page.getByTestId("brand-kit-select").locator("option:checked");
  await page.goto(design);
  // Nothing applied yet: the first kit.
  await expect(chosen).toHaveText("Test 1");
  await page.getByTestId("brand-kit-select").selectOption({ label: "Test 2" });
  await page.getByTestId("brand-kit-apply").click();
  await expect(page.getByTestId("brand-kit-applied")).toContainText("Brand kit applied");
  await expect(chosen).toHaveText("Test 2");
  await info.attach("kit-choice", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  // Still true after coming back later.
  await page.goto(design);
  await expect(chosen).toHaveText("Test 2");

  await page.goto("/dashboard");
  const thumb = page.getByTestId("code-thumb");
  await expect(thumb).toBeVisible();
  // A frame makes the picture taller than wide; the square must hold all of it.
  const fit = await thumb.evaluate(box => {
    const img = box.querySelector("img")!;
    return { taller: img.naturalHeight > img.naturalWidth, inside: img.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom + 0.5, fit: getComputedStyle(img).objectFit };
  });
  expect(fit).toEqual({ taller: true, inside: true, fit: "contain" });
  await info.attach("list-thumb", { body: await page.screenshot(), contentType: "image/png" });
});
