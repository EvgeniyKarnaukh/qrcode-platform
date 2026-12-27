import { openSubscriptionSheet } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { localDb, openSheet, signInBuyer, uniqueEmail } from "./helpers";
import { openAccountMenu } from "./helpers";

const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

async function capture(page: Page, info: TestInfo, name: string) {
  await fits(page);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await info.attach(name, { body: await page.screenshot({ fullPage: true, animations: "disabled" }), contentType: "image/png" });
  // The title streams in with the page; axe must not look between two pages.
  await expect(page).toHaveTitle(/\S/);
  const result = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(n => n.target) })), name).toEqual([]);
}

test("Team list, invites, role sheets, questions and menus", async ({ page, context, browser }, info) => {
  test.slow();
  const mobile = info.project.name === "mobile";
  await page.setViewportSize({ width: mobile ? 360 : 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const db = localDb();
  expect(process.env.STRIPE_API_BASE).toBe("http://localhost:12111");
  const ownerEmail = uniqueEmail(`team-owner-${info.project.name}`);
  const addedEmail = uniqueEmail(`team-new-${info.project.name}`);
  const joinedEmail = uniqueEmail(`team-joined-${info.project.name}`);
  const expiredEmail = uniqueEmail(`team-expired-with-a-long-address-${info.project.name}`);
  const owner = await db.auth.admin.createUser({ email: ownerEmail, email_confirm: true });
  const joined = await db.auth.admin.createUser({ email: joinedEmail, email_confirm: true });
  expect(owner.error).toBeNull();
  expect(joined.error).toBeNull();
  const ownerId = owner.data.user!.id;

  await page.goto("/pricing");
  await page.getByTestId("cookie-reject").click();
  await openSubscriptionSheet(page, "agency");
  await page.getByTestId("subscription-consent-agency").check();
  await page.getByTestId("subscribe-agency").click();
  await page.getByTestId("fake-email").fill(ownerEmail);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toHaveAttribute("data-plan", "agency");
  await signInBuyer(context, ownerEmail);

  await page.goto("/dashboard/team");
  await expect(page.getByTestId("team-owner")).toBeVisible();
  await expect(page.getByTestId("team-owner")).toContainText("Owner, you");
  await capture(page, info, "team-owner-only");
  // A local, joined admin and an expired invitation make the other list states reproducible.
  expect((await db.from("team_members").insert([
    { account_id: ownerId, user_id: joined.data.user!.id, email: joinedEmail, role: "admin", accepted_at: new Date().toISOString() },
    { account_id: ownerId, email: expiredEmail, role: "viewer", invite_expires_at: new Date(0).toISOString() },
  ])).error).toBeNull();
  await page.reload();
  const member = (email: string) => page.getByTestId("team-member").filter({ has: page.getByTestId("member-email").filter({ hasText: email }) });
  const expired = member(expiredEmail);
  const admin = member(joinedEmail);
  const added = member(addedEmail);
  await expect(expired).toHaveAttribute("data-state", "expired");
  await expect(admin).toHaveAttribute("data-state", "joined");
  await expect(page.getByTestId("team-seat-usage")).toContainText("2 of 10");
  await expect(page.getByTestId("team-owner").getByTestId("member-menu")).toHaveCount(0);
  await capture(page, info, "team-joined-expired");

  const inviteTrigger = page.getByTestId("open-invite");
  const sheet = page.getByTestId("invite-sheet");
  const emailField = page.getByTestId("invite-member-email");
  const openInvite = () => openSheet(inviteTrigger, sheet);
  await openInvite();
  await expect(emailField).toBeFocused();
  await expect(page.getByTestId("member-role-editor")).toBeChecked();
  await capture(page, info, "invite");
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(inviteTrigger).toBeFocused();
  await openInvite();
  await page.mouse.click(4, 4);
  await expect(sheet).toBeHidden();
  await expect(inviteTrigger).toBeFocused();

  await openInvite();
  await emailField.fill(ownerEmail);
  await page.getByTestId("invite-member").click();
  await expect(sheet).toBeVisible();
  await expect(sheet.getByTestId("team-sheet-error")).toHaveText("That is your own email address.");
  await expect(emailField).toHaveValue(ownerEmail);
  await capture(page, info, "invite-error");
  await emailField.fill(addedEmail);
  await page.getByTestId("member-role-viewer").check();
  await page.getByTestId("invite-member").click();
  await expect(sheet).toBeHidden();
  await expect(added).toHaveAttribute("data-state", "invited");
  await expect(added).toHaveAttribute("data-role", "viewer");
  await expect(page.getByTestId("team-status")).toContainText(addedEmail);
  await expect(page.getByTestId("team-seat-usage")).toContainText("3 of 10");
  await expect(inviteTrigger).toBeFocused();
  await capture(page, info, "team-invited");

  const menu = page.getByTestId("member-menu-panel");
  const roleSheet = page.getByTestId("change-role-sheet");
  const question = page.getByTestId("remove-member-question");
  const openMenu = (row: ReturnType<typeof member>) => openSheet(row.getByTestId("member-menu"), menu);
  await openMenu(added);
  await expect(added.getByTestId("member-menu")).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByTestId("resend-member-invite")).toBeFocused();
  await capture(page, info, "menu-invited");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(added.getByTestId("member-menu")).toBeFocused();
  await openMenu(added);
  await page.mouse.click(4, 4);
  await expect(menu).toBeHidden();

  await openMenu(added);
  await openSheet(page.getByTestId("open-change-role"), roleSheet);
  await expect(menu).toBeHidden();
  await expect(page.getByTestId("member-role-viewer")).toBeChecked();
  await expect(page.getByTestId("member-role-viewer")).toBeFocused();
  await capture(page, info, "change-invited-role");
  await page.getByTestId("member-role-editor").check();
  await page.getByTestId("change-member-role").click();
  await expect(roleSheet).toBeHidden();
  await expect(added).toHaveAttribute("data-role", "editor");
  await expect(page.getByTestId("team-status")).toContainText(addedEmail);
  await expect(added.getByTestId("member-menu")).toBeFocused();

  await openMenu(expired);
  await capture(page, info, "menu-expired");
  await page.getByTestId("resend-member-invite").click();
  await expect(menu).toBeHidden();
  await expect(expired).toHaveAttribute("data-state", "invited");
  await expect(page.getByTestId("team-status")).toContainText(expiredEmail);

  await openMenu(admin);
  await expect(page.getByTestId("resend-member-invite")).toHaveCount(0);
  await capture(page, info, "menu-joined");
  await openSheet(page.getByTestId("open-change-role"), roleSheet);
  await expect(page.getByTestId("member-role-admin")).toBeChecked();
  await capture(page, info, "change-joined-role");
  await page.getByTestId("team-sheet-close").click();
  await expect(admin.getByTestId("member-menu")).toBeFocused();
  await openMenu(admin);
  await openSheet(page.getByTestId("remove-member"), question);
  await expect(page.getByTestId("remove-member-keep")).toBeFocused();
  await capture(page, info, "remove-joined-question");
  await page.getByTestId("remove-member-keep").click();
  await expect(admin.getByTestId("member-menu")).toBeFocused();
  await expect(admin).toHaveCount(1);

  // The actual joined admin sees the same management controls and the self marker.
  const otherContext = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width: mobile ? 360 : 1280, height: 800 } });
  try {
    await signInBuyer(otherContext, joinedEmail);
    const other = await otherContext.newPage();
    await other.goto("/dashboard");
    if (await other.getByTestId("cookie-reject").isVisible()) await other.getByTestId("cookie-reject").click();
    await openAccountMenu(other);
    await other.getByTestId("account-switcher").selectOption(ownerId);
    await other.getByTestId("switch-account").click();
    await expect(other.getByTestId("account-menu-sheet")).toBeHidden();
    await openAccountMenu(other);
    await expect(other.getByTestId("account-switcher")).toHaveValue(ownerId);
    await expect.poll(async () => (await otherContext.cookies()).find(cookie => cookie.name === "ltqr_account")?.value).toBe(ownerId);
    await other.goto("/dashboard/team");
    await expect(other.getByTestId("open-invite")).toBeVisible();
    await expect(other.getByTestId("team-member").filter({ hasText: joinedEmail })).toContainText("Admin, you");
    await capture(other, info, "team-as-admin");
    for (const role of ["editor", "viewer"]) {
      await openMenu(admin);
      await openSheet(page.getByTestId("open-change-role"), roleSheet);
      await page.getByTestId(`member-role-${role}`).check();
      await page.getByTestId("change-member-role").click();
      await expect(admin).toHaveAttribute("data-role", role);
      await expect(roleSheet).toBeHidden();
      await other.goto("/dashboard/team");
      await expect(other.getByTestId("team-member").filter({ hasText: joinedEmail })).toHaveAttribute("data-role", role);
      await expect(other.getByTestId("open-invite")).toHaveCount(0);
      await expect(other.getByTestId("invite-member-form")).toHaveCount(0);
      await expect(other.getByTestId("member-menu")).toHaveCount(0);
      if (!mobile) await expect(other.getByTestId("account-tab-api")).toHaveCount(0);
      await capture(other, info, `team-as-${role}`);
    }
  } finally { await otherContext.close(); }

  await openMenu(added);
  await openSheet(page.getByTestId("remove-member"), question);
  await expect(page.getByTestId("remove-member-keep")).toBeFocused();
  await capture(page, info, "cancel-invite-question");
  await page.getByTestId("remove-member-yes").click();
  await expect(question).toBeHidden();
  await expect(added).toHaveCount(0);
  await expect(inviteTrigger).toBeFocused();
  await openMenu(admin);
  await openSheet(page.getByTestId("remove-member"), question);
  await page.getByTestId("remove-member-yes").click();
  await expect(admin).toHaveCount(0);
  await expect(page.getByTestId("team-seat-usage")).toContainText("2 of 10");

  // Only live invites count toward capacity. Full seats never hide the Invite button:
  // the existing server action must explain the limit in the open sheet.
  expect((await db.from("team_members").insert(Array.from({ length: 8 }, (_, index) => ({
    account_id: ownerId, email: uniqueEmail(`team-full-${index}`), role: "viewer",
    invite_expires_at: new Date(Date.now() + 86_400_000).toISOString(),
  })))).error).toBeNull();
  await page.reload();
  await expect(page.getByTestId("team-seat-usage")).toContainText("10 of 10");
  await openInvite();
  await emailField.fill(uniqueEmail("team-over-limit"));
  await page.getByTestId("invite-member").click();
  await expect(sheet.getByTestId("team-sheet-error")).toContainText("All seats of your plan are in use.");
  await capture(page, info, "invite-full-team-error");
  await page.getByTestId("team-sheet-close").click();

  for (const lang of ["en", "de", "uk"]) {
    await page.goto(`${lang === "en" ? "" : "/" + lang}/dashboard/team`);
    await expect(page.getByTestId("team-owner")).toBeVisible();
    await fits(page);
    if (!mobile) await expect(page.getByTestId("account-tab-team")).toHaveAttribute("aria-current", "page");
    const language = page.getByTestId("language-switcher");
    expect(await language.evaluate(el => !!el.closest("footer"))).toBe(true);
    if (mobile) expect((await language.boundingBox())!.y).toBeGreaterThanOrEqual(800);
    await openInvite();
    await capture(page, info, `invite-${lang}`);
    await page.getByTestId("team-sheet-close").click();
    await expect(inviteTrigger).toBeFocused();
  }
  await page.getByTestId("language-switcher").selectOption("de");
  await expect(page).toHaveURL(/\/de\/dashboard\/team$/);
  await expect(page.getByTestId("language-switcher")).toHaveValue("de");
  await fits(page);
  if (!mobile) {
    await page.setViewportSize({ width: 640, height: 800 });
    await fits(page);
    await page.goto("/uk/dashboard/team");
    await expect(page.getByTestId("team-owner")).toBeVisible();
    await fits(page);
  }
});


test("Team without a plan has only the upgrade note", async ({ page, context }, info) => {
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  const email = uniqueEmail(`team-no-plan-${info.project.name}`);
  const created = await localDb().auth.admin.createUser({ email, email_confirm: true });
  expect(created.error).toBeNull();
  await signInBuyer(context, email);
  await page.goto("/dashboard/team");
  await expect(page.getByTestId("team-plan-note")).toBeVisible();
  if (await page.getByTestId("cookie-reject").isVisible()) await page.getByTestId("cookie-reject").click();
  await expect(page.getByTestId("open-invite")).toHaveCount(0);
  await expect(page.getByTestId("team-owner")).toHaveCount(0);
  await expect(page.getByTestId("team-member")).toHaveCount(0);
  await capture(page, info, "team-no-plan");
});
