import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { closeDialog, localDb, openAccountMenu, signInBuyer, uniqueEmail } from "./helpers";
import { dismissCookies } from "./new-look-c27-helpers";
import en from "@/messages/pricing/en";
import de from "@/messages/pricing/de";
import uk from "@/messages/pricing/uk";
import { format, formatDate } from "@/modules/i18n";

const copy = { en, de, uk };

async function captureMenu(page: Page, name: string) {
  const menu = page.getByTestId("account-menu-sheet");
  await expect(menu).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect(await menu.evaluate(root => {
    const controls = Array.from(root.querySelectorAll<HTMLElement>("a, button, select"))
      .filter(el => el.getClientRects().length > 0);
    return controls.filter(el => {
      // The separate account-switcher group deliberately keeps its existing
      // labelled select and button. All menu rows have a decorative icon.
      const switcher = el.closest('[data-testid="account-menu-switcher"]');
      const icon = el.tagName === "SELECT" ? el.parentElement?.querySelector("svg") : el.querySelector("svg");
      return Math.round(el.getBoundingClientRect().height) < 44 || (!switcher && !icon);
    }).map(el => el.getAttribute("data-testid") ?? el.tagName);
  }), `${name}: control size and icon`).toEqual([]);
  expect(await menu.evaluate(root => {
    // All visible white-group rows must be interactive, not plain text.
    const groups = Array.from(root.querySelectorAll<HTMLElement>("div, form")).filter(el => el.classList.contains("rounded-2xl") && el.classList.contains("bg-white"));
    const white = groups.filter(el => el.getClientRects().length > 0 && getComputedStyle(el).backgroundColor === "rgb(255, 255, 255)");
    return white.flatMap(group => [...group.children]).filter(el =>
      !el.matches("a, button, select") && !el.querySelector("a, button, select")
    ).map(el => el.tagName);
  }), `${name}: no inert white rows`).toEqual([]);
  expect(await menu.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const violations = (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()).violations;
  expect(violations, name).toEqual([]);
  await test.info().attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
}

for (const lang of ["en", "de", "uk"] as const) {
  test(`account menu: roles and plan states (${lang})`, async ({ page, context, browser }, info) => {
    test.setTimeout(180_000);
    const db = localDb();
    const mobile = info.project.name === "mobile";
    const width = mobile ? 360 : 1280;
    const prefix = lang === "en" ? "" : `/${lang}`;
    const path = `${prefix}/dashboard`;
    const t = copy[lang].subscription;
    const email = uniqueEmail("menu");
    const owner = await db.auth.admin.createUser({ email, email_confirm: true });
    expect(owner.error).toBeNull();
    const ownerId = owner.data.user!.id;
    const periodEnd = new Date(Date.now() + 365 * 86400000).toISOString();
    await signInBuyer(context, email);
    await page.setViewportSize({ width, height: 800 });

    const menu = page.getByTestId("account-menu-sheet");
    const plan = menu.getByTestId("subscription-card");
    async function open() {
      await page.goto(path);
      await dismissCookies(page);
      await openAccountMenu(page);
      await expect(menu).toContainText(email);
      for (const id of ["dashboard-clients-link", "dashboard-team-link", "dashboard-kits-link", "dashboard-domains-link", "dashboard-api-link"]) {
        if (mobile) await expect(menu.getByTestId(id)).toBeVisible();
        else await expect(menu.getByTestId(id)).toBeHidden();
      }
      await expect(menu.getByTestId("dashboard-receipts-link")).toHaveAttribute("href", `${path}/receipts`);
      await expect(menu.getByTestId("manage-labels")).toBeVisible();
      await expect(menu.getByTestId("your-data-toggle")).toBeVisible();
      await expect(menu.getByTestId("language-switcher")).toHaveValue(lang);
      await expect(menu.getByTestId("account-menu-close")).toHaveCount(mobile ? 1 : 0);
    }
    await open();
    await expect(plan).toHaveCount(0);
    await captureMenu(page, `${width}-${lang}-no-plan`);
    if (mobile) {
      await menu.getByTestId("account-menu-close").click();
      await expect(menu).toBeHidden();
      await expect(page.getByTestId("account-menu").filter({ visible: true })).toBeFocused();
    } else await closeDialog(page, "account-menu-sheet");

    const sub = await db.from("subscriptions").insert({
      user_id: ownerId, plan: "agency", period: "yearly", status: "active",
      stripe_customer_id: `cus_${ownerId}`, stripe_subscription_id: `sub_${ownerId}`,
      current_period_start: new Date().toISOString(), current_period_end: periodEnd,
    }).select("id").single();
    expect(sub.error).toBeNull();
    const expectedPlan = format(t.planName, { plan: copy[lang].subs.agency.name });
    for (const [state, ends, dateKey] of [
      ["active", false, "renews"], ["active", true, "ends"], ["past_due", false, "renews"],
    ] as const) {
      expect((await db.from("subscriptions").update({ status: state, cancel_at_period_end: ends }).eq("id", sub.data!.id)).error).toBeNull();
      await open();
      await expect(plan).toHaveAttribute("data-status", state);
      const button = plan.getByTestId("manage-subscription");
      const date = format(t.shortDates[dateKey], { date: formatDate(lang, periodEnd) });
      await expect(button).toContainText(expectedPlan);
      await expect(button).toContainText(date);
      await expect(button).toHaveAccessibleName(`${t.manage} ${expectedPlan} ${t.statuses[state]} ${date}`);
      if (state === "past_due") {
        await expect(button).toContainText(t.statuses.past_due);
        await expect(page.getByTestId("subscription-past-due")).toBeVisible();
      }
      await captureMenu(page, `${width}-${lang}-${ends ? "ending" : state}`);
      if (mobile && lang === "en" && state === "active" && !ends) {
        await page.setViewportSize({ width: 390, height: 720 });
        // No scrollIntoView: the row must already be on screen.
        expect(await menu.evaluate(el => {
          const signOut = el.querySelector('[data-testid="sign-out"]')!.getBoundingClientRect();
          return el.scrollHeight <= el.clientHeight + 1 && signOut.top >= 0 && signOut.bottom <= innerHeight;
        })).toBe(true);
        await test.info().attach("390x720-en-owner", { body: await page.screenshot({ animations: "disabled" }), contentType: "image/png" });
        await page.setViewportSize({ width: 320, height: 720 });
        expect(await menu.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.setViewportSize({ width, height: 800 });
      }
      await closeDialog(page, "account-menu-sheet");
    }

    expect((await db.from("subscriptions").update({ status: "active" }).eq("id", sub.data!.id)).error).toBeNull();

    // The full-row native language picker keeps this route and its query.
    await page.goto(`${path}?q=menu`);
    await openAccountMenu(page);
    const language = menu.getByTestId("language-switcher");
    const target = lang === "de" ? "uk" : "de";
    expect(await language.evaluate(el => {
      const row = el.parentElement!.getBoundingClientRect();
      const select = el.getBoundingClientRect();
      return select.width === row.width && select.height === row.height;
    })).toBe(true);
    await language.selectOption(target);
    await expect(page).toHaveURL(new RegExp(`/${target}/dashboard\\?q=menu$`));

    const viewerEmail = uniqueEmail("menu-viewer");
    const viewer = await db.auth.admin.createUser({ email: viewerEmail, email_confirm: true });
    expect(viewer.error).toBeNull();
    expect((await db.from("team_members").insert({
      account_id: ownerId, user_id: viewer.data.user!.id, email: viewerEmail, role: "viewer",
      accepted_at: new Date().toISOString(),
    })).error).toBeNull();
    const viewerContext = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width, height: 800 } });
    try {
      await signInBuyer(viewerContext, viewerEmail);
      const other = await viewerContext.newPage();
      await other.goto(path);
      await dismissCookies(other);
      await openAccountMenu(other);
      const otherMenu = other.getByTestId("account-menu-sheet");
      const switcher = otherMenu.getByTestId("account-switcher");
      await expect(switcher).toBeVisible();
      await expect(otherMenu.getByTestId("subscription-card")).toHaveCount(0);
      await captureMenu(other, `${width}-${lang}-two-accounts`);
      await switcher.selectOption(ownerId);
      await otherMenu.getByTestId("switch-account").click();
      await expect(otherMenu).toBeHidden();
      await openAccountMenu(other);
      await expect(otherMenu.getByTestId("account-switcher")).toHaveValue(ownerId);
      for (const id of ["subscription-card", "dashboard-receipts-link", "manage-labels", "dashboard-api-link"]) {
        await expect(otherMenu.getByTestId(id)).toHaveCount(0);
      }
      await expect(otherMenu.getByTestId("your-data-toggle")).toBeVisible();
      await captureMenu(other, `${width}-${lang}-viewer`);
      await closeDialog(other, "account-menu-sheet");
    } finally { await viewerContext.close(); }
  });
}
