import { expect, test } from "@playwright/test";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { openDashboardCard, openDashboardSearch, openFilters, closeDialog, openAccountMenu, openCardRow, openSheet, page$, scan, uniqueEmail } from "./helpers";

test("search, organize, filter and export codes without changing an archived redirect", async ({ page, context, request }, info) => {
  test.slow();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const email = uniqueEmail(info.project.name);
  const created = await admin.auth.admin.createUser({ email, email_confirm: true });
  expect(created.error).toBeNull();
  if (!created.data.user) throw new Error("local test user missing");
  const result = await admin.auth.admin.generateLink({ type: "magiclink", email });
  expect(result.error).toBeNull();
  if (!result.data.user || !result.data.properties) throw new Error("local magic link missing");
  expect(result.data.user.id).toBe(created.data.user.id);
  const ownerId = created.data.user.id;
  const cookies = new Map<string, { name: string; value: string; options: CookieOptions }>();
  const supabase = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => [...cookies.values()],
      setAll: (list) => { for (const cookie of list) cookies.set(cookie.name, cookie); },
    },
  });
  const verified = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: result.data.properties.hashed_token });
  expect(verified.error).toBeNull();
  await context.addCookies([...cookies.values()].filter((cookie) => cookie.value).map(({ name, value }) => ({
    name, value, url: "http://localhost:3000",
  })));

  const suffix = Date.now().toString(36);
  const slug = `menu-${suffix}`;
  const other = `other-${suffix}`;
  const destination = `https://example.com/unique-destination-${suffix}`;
  const seeded = await admin.from("codes").insert([
    { owner_id: ownerId, slug, name: "Cafe 50%_off", destination, status: "archived", paid_at: new Date().toISOString() },
    { owner_id: ownerId, slug: other, name: "Cafe 50xxoff", destination: "https://example.org/", status: "active", paid_at: new Date().toISOString() },
  ]).select("id, slug");
  expect(seeded.error).toBeNull();
  const id = seeded.data!.find((code) => code.slug === slug)!.id;
  // 360 px in both projects; keyboard-specific interactions work independently of device type.
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(page$("/dashboard"));
  const search = page.getByTestId("code-search");
  const results = page.getByTestId("code-results");
  const card = page.getByTestId(`code-details-${id}`);
  const row = page.locator(`[data-testid="code-card"][data-code-id="${id}"]`);
  // Active count excludes the archived code; searching still includes it.
  await expect(results).toHaveAttribute("data-count", "1");
  await openDashboardSearch(page);
  await search.fill("50%_off");
  await expect(results).toHaveAttribute("data-count", "1");
  await expect(search).toBeFocused();
  await openDashboardCard(row);
  await expect(card).toBeVisible();
  await page.goBack();
  await search.fill(slug.toUpperCase());
  await expect(page).toHaveURL(/q=MENU-/);
  await expect(results).toHaveAttribute("data-count", "1");
  await search.fill("unique-destination");
  await expect(page).toHaveURL(/q=unique-destination/);
  await openDashboardCard(row);
  await expect(card).toBeVisible();
  await page.goBack();
  await search.fill("no-match-for-this-code");
  await expect(results).toHaveAttribute("data-count", "0");
  await openFilters(page);
  await page.getByTestId("clear-filters").click();
  await expect(results).toHaveAttribute("data-count", "1");
  await closeDialog(page, "filters-sheet");

  await openAccountMenu(page);
  await page.getByTestId("manage-labels").press("Enter");
  for (const [kind, name] of [["folder", "Menus"], ["tag", "Lunch"], ["tag", "Seasonal"]] as const) {
    await page.getByTestId(`new-${kind}`).click();
    const form = page.getByTestId(`create-${kind}`);
    await expect(form.getByTestId("label-name")).toHaveValue("");
    await form.getByTestId("label-name").fill(name);
    await form.getByTestId("save-label").click();
    await expect(page.getByTestId("organization-status")).toHaveAttribute("data-state", "saved");
    await expect(form).toHaveCount(0);
  }
  await closeDialog(page, "labels-sheet");
  const labels = await admin.from("code_labels").select("id, name").eq("owner_id", ownerId);
  expect(labels.error).toBeNull();
  const labelId = (name: string) => labels.data!.find((label) => label.name === name)!.id;
  const folderId = labelId("Menus");
  const tagId = labelId("Lunch");
  const seasonalId = labelId("Seasonal");

  await openFilters(page);
  await page.getByTestId("filter-status").selectOption("archived");
  await expect(results).toHaveAttribute("data-count", "1");
  await closeDialog(page, "filters-sheet");
  await openDashboardCard(row);
  await openCardRow(card, "organize-code");
  await card.getByTestId("assign-folder").selectOption(folderId);
  await card.getByTestId(`assign-tag-${tagId}`).press("Space");
  await card.getByTestId(`assign-tag-${seasonalId}`).check();
  await card.getByTestId("save-organization").click();
  await expect(card.getByTestId("code-page-status")).toHaveAttribute("data-state", "saved");
  const openMenu = () => openSheet(card.getByTestId("code-menu"), card.getByTestId("code-menu-panel"));
  await openMenu();
  await expect(card.getByTestId("code-folder")).toHaveText("Menus");
  await expect(card.getByTestId("code-tags")).toContainText("Lunch");
  await expect(card.getByTestId("code-tags")).toContainText("Seasonal");
  await closeDialog(page, "code-menu-panel");
  await page.goBack();
  await openFilters(page);
  await page.getByTestId("filter-status").selectOption("all");
  await page.getByTestId("filter-tag").selectOption(tagId);
  await expect(page).toHaveURL(new RegExp(`tag=${tagId}`));
  await expect(results).toHaveAttribute("data-count", "1");
  await closeDialog(page, "filters-sheet");
  await openDashboardCard(row);
  await expect(card).toBeVisible();
  await page.goBack();
  await openFilters(page);
  await page.getByTestId("filter-folder").selectOption(folderId);
  await expect(page).toHaveURL(new RegExp(`folder=${folderId}`));
  await closeDialog(page, "filters-sheet");
  await openDashboardCard(row);
  await expect(card).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });
  await page.goBack();

  // Renames do not change ids or the currently selected filter.
  await openAccountMenu(page);
  await page.getByTestId("manage-labels").click();
  for (const [label, name] of [[tagId, "Lunch service"], [folderId, "Restaurant menus"]]) {
    await page.getByTestId(`label-row-${label}`).click();
    const form = page.getByTestId(`label-${label}`);
    await form.getByTestId("label-name").fill(name);
    await form.getByTestId("save-label").click();
    await expect(form).toHaveCount(0);
  }
  await closeDialog(page, "labels-sheet");
  await openDashboardCard(row);
  await openMenu();
  await expect(card.getByTestId("code-tags")).toContainText("Lunch service");
  await expect(card.getByTestId("code-folder")).toHaveText("Restaurant menus");
  await closeDialog(page, "code-menu-panel");
  await page.goBack();
  const json = await page.request.get(page$("/dashboard/export-data?format=json"));
  expect(json.ok()).toBe(true);
  expect((await json.json()).codes).toEqual(expect.arrayContaining([
    expect.objectContaining({ slug, folder: "Restaurant menus", tags: ["Lunch service", "Seasonal"], status: "archived" }),
  ]));
  const csv = await page.request.get(page$("/dashboard/export-data?format=csv"));
  expect(csv.ok()).toBe(true);
  expect(await csv.text()).toContain('Restaurant menus,"[""Lunch service"",""Seasonal""]"');

  async function deleteLabel(label: string) {
    await openAccountMenu(page);
    await page.getByTestId("manage-labels").click();
    await page.getByTestId(`label-row-${label}`).click();
    await page.getByTestId("delete-label").click();
    await page.getByTestId("confirm-delete-label").click();
    // The question replaces the list, so wait for the list before looking for the row.
    await expect(page.getByTestId("new-folder")).toBeVisible();
    await expect(page.getByTestId(`label-row-${label}`)).toHaveCount(0);
    await closeDialog(page, "labels-sheet");
  }
  await deleteLabel(folderId);
  await expect(results).toHaveAttribute("data-count", "0");
  await openFilters(page);
  await page.getByTestId("clear-filters").click();
  await page.getByTestId("filter-status").selectOption("archived");
  await closeDialog(page, "filters-sheet");
  await openDashboardCard(row);
  await openMenu();
  await expect(card.getByTestId("code-folder")).not.toHaveText("Restaurant menus");
  await closeDialog(page, "code-menu-panel");
  await page.goBack();
  await deleteLabel(tagId);
  await openDashboardCard(row);
  await openMenu();
  await expect(card.getByTestId("code-tags")).not.toContainText("Lunch service");
  await expect(card.getByTestId("code-tags")).toContainText("Seasonal");
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });
});
