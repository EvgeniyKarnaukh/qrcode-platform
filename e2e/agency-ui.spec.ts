import { openSubscriptionSheet } from "./helpers";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { openCardRow, openDashboardCard, openSheet, signInLinkFor, uniqueEmail } from "./helpers";
import { openAccountMenu, closeDialog, openFilters } from "./helpers";

const FAKE = "http://localhost:12111";

function localAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  return createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
}

async function signIn(page: Page, email: string, request: APIRequestContext) {
  // /login streams the real form over its Suspense fallback; wait until only one is left.
  await expect(page.getByTestId("login-email")).toHaveCount(1);
  await page.getByTestId("login-email").fill(email);
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("login-sent")).toBeVisible();
  await page.goto(await signInLinkFor(request, email));
}

async function capturedLink(request: APIRequestContext, email: string, kind: "team_invite" | "code_transfer") {
  let link = "";
  await expect.poll(async () => {
    const response = await request.get(`${FAKE}/__emails/latest?to=${encodeURIComponent(email)}&kind=${kind}`);
    if (!response.ok()) return "";
    const message = await response.json();
    const path = kind === "team_invite" ? "invite" : "transfer";
    link = new RegExp(`http://localhost:3000/${path}/[A-Za-z0-9_-]{43}`).exec(message.text ?? "")?.[0] ?? "";
    return link;
  }, { timeout: 15_000 }).not.toBe("");
  return link;
}

test("Agency manages clients, invites a viewer and enforces the selected account's permissions", async ({ page, browser, request }, info) => {
  test.slow();
  const admin = localAdmin();
  const ownerEmail = uniqueEmail(`agency-owner-${info.project.name}`);
  const viewerEmail = uniqueEmail(`agency-viewer-${info.project.name}`);
  await page.goto("/pricing");
  await openSubscriptionSheet(page, "agency");
  await page.getByTestId("subscription-consent-agency").check();
  await page.getByTestId("subscribe-agency").click();
  await page.getByTestId("fake-email").fill(ownerEmail);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toHaveAttribute("data-plan", "agency");
  await page.goto("/login");
  await signIn(page, ownerEmail, request);
  await openAccountMenu(page);
  await expect(page.getByTestId("subscription-card")).toHaveAttribute("data-plan", "agency");
  await closeDialog(page, "account-menu-sheet");

  const users = await admin.auth.admin.listUsers({ perPage: 1000 });
  expect(users.error).toBeNull();
  const owner = users.data.users.find(user => user.email === ownerEmail);
  expect(owner).toBeTruthy();
  const ownerId = owner!.id;
  // Fake Checkout does not emit invoice.paid; seed the corresponding ledger fixture
  // so the test distinguishes the Agency account's credits from the viewer's zero.
  const sub = await admin.from("subscriptions").select("id,period").eq("user_id", ownerId).single();
  expect(sub.error).toBeNull();
  const invoice = await admin.from("subscription_invoices").insert({
    subscription_id: sub.data!.id, user_id: ownerId, stripe_invoice_id: `in_e2e_${ownerId}`,
    plan: "agency", period: sub.data!.period, codes_included: 10, currency: "eur", livemode: false,
  }).select("id").single();
  expect(invoice.error).toBeNull();
  const grant = await admin.from("credit_ledger").insert({
    user_id: ownerId, subscription_invoice_id: invoice.data!.id, reason: "subscription_included", delta: 10,
  });
  expect(grant.error).toBeNull();
  const slug = `agency-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const { data: code, error } = await admin.from("codes").insert({
    owner_id: ownerId, slug, name: "Agency menu", destination: "https://example.com/menu",
    status: "active", paid_at: new Date().toISOString(),
  }).select("id").single();
  expect(error).toBeNull();
  const codeId = code!.id as string;

  await page.goto("/dashboard/clients");
  await expect(page.getByTestId("client-usage")).toContainText("0 of 25");
  await openSheet(page.getByTestId("open-add-client"), page.getByTestId("add-client-sheet"));
  await page.getByTestId("client-name").fill("Cafe");
  await page.getByTestId("create-client").click();
  const client = page.getByTestId("client-row");
  await expect(client.getByTestId("client-name-text")).toHaveText("Cafe");
  await expect(page.getByTestId("client-usage")).toContainText("1 of 25");
  const detail = (await client.getByTestId("client-detail").getAttribute("href"))!;
  const clientId = detail.split("/").pop()!;
  await page.goto("/dashboard");
  const card = page.getByTestId(`code-details-${codeId}`);
  await openDashboardCard(card);
  await openCardRow(card, "code-client-toggle");
  await card.getByTestId("assign-client").selectOption(clientId);
  await card.getByTestId("save-client-assignment").click();
  await expect(page.getByTestId("code-client-sheet")).toBeHidden();
  await openSheet(card.getByTestId("code-menu"), card.getByTestId("code-menu-panel"));
  await expect(card.getByTestId("code-client")).toContainText("Cafe");
  await page.goto("/dashboard");
  await openFilters(page);
  await page.getByTestId("filter-client").selectOption(clientId);
  await expect(page).toHaveURL(new RegExp(`client=${clientId}`));
  await expect(page.getByTestId("code-results")).toHaveAttribute("data-count", "1");

  const seeded = await admin.from("scan_daily").insert({
    code_id: codeId, day: new Date().toISOString().slice(0, 10), country: "IE", device: "mobile", os: "ios", scans: 5,
  });
  expect(seeded.error).toBeNull();
  await page.goto(detail);
  await expect(page.getByTestId("client-scans")).toHaveText("5");
  const report = await page.context().request.get(`${detail}/report`);
  expect(report.ok()).toBe(true);
  expect(await report.text()).toContain("Agency menu,");
  expect(await report.text()).toContain(",5\r\n");
  await openSheet(page.getByTestId("client-menu"), page.getByTestId("client-menu-panel"));
  await expect(page.getByTestId("print-report")).toBeVisible();
  await openSheet(page.getByTestId("edit-client"), page.getByTestId("edit-client-sheet"));
  await page.getByTestId("client-name").fill("Cafe Dublin");
  await page.getByTestId("rename-client").click();
  await expect(page.getByTestId("clients-status")).toHaveText("Saved.");
  await expect(page.getByTestId("edit-client-sheet")).toHaveCount(0);
  await openSheet(page.getByTestId("client-menu"), page.getByTestId("client-menu-panel"));
  await page.getByTestId("archive-client").click();
  await expect(page.getByTestId("client-menu-panel")).toHaveCount(0);
  await page.goto("/dashboard/clients");
  await expect(page.getByTestId("archived-clients")).toBeVisible();
  await page.getByTestId("archived-clients").click();
  await expect(client.getByTestId("client-name-text")).toHaveText("Cafe Dublin");
  await expect(client).toHaveAttribute("data-archived", "true");
  await expect(page.getByTestId("client-usage")).toContainText("0 of 25");
  await client.getByTestId("archive-client").click();
  await expect(client).toHaveAttribute("data-archived", "false");
  await expect(client.getByTestId("client-code-count")).toHaveText("1 code");

  await page.goto("/dashboard");
  await openDashboardCard(card);
  await openCardRow(card, "transfer-code");
  const recipient = uniqueEmail("transfer-recipient");
  await card.getByTestId("transfer-email").fill(recipient);
  await card.getByTestId("send-transfer").click();
  await expect(page.getByTestId("open-transfer")).toContainText(recipient);
  await capturedLink(request, recipient, "code_transfer");
  await page.getByTestId("cancel-transfer").click();
  await expect(page.getByTestId("open-transfer")).toHaveCount(0);

  // Capture an actual owner-only server action and its opaque action arguments.
  await card.getByTestId("edit-code").click();
  await card.getByTestId("code-name").fill("Owner-approved menu");
  const actionRequest = page.waitForRequest(req => req.method() === "POST" && Boolean(req.headers()["next-action"]));
  await card.getByTestId("save-code").click();
  const ownerAction = await actionRequest;
  await expect(card.getByTestId("code-page-status")).toHaveAttribute("data-state", "saved");
  await card.getByTestId("edit-code").click();
  await card.getByTestId("code-name").fill("Final menu");
  await card.getByTestId("save-code").click();
  await expect.poll(async () => (await admin.from("codes").select("name").eq("id", codeId).single()).data?.name).toBe("Final menu");
  await page.goto("/dashboard");
  await expect(page.getByTestId("credits-balance")).toHaveAttribute("data-balance", "10");
  const credits = "10";

  await page.goto("/dashboard/team");
  await expect(page.getByTestId("team-seat-usage")).toContainText("1 of 10");
  await openSheet(page.getByTestId("open-invite"), page.getByTestId("invite-sheet"));
  await page.getByTestId("invite-member-email").fill(viewerEmail);
  await page.getByTestId("member-role-viewer").check();
  await page.getByTestId("invite-member").click();
  const member = page.getByTestId("team-member");
  await expect(member).toHaveAttribute("data-state", "invited");
  await expect(page.getByTestId("team-seat-usage")).toContainText("2 of 10");
  const firstInvite = await capturedLink(request, viewerEmail, "team_invite");
  await openSheet(member.getByTestId("member-menu"), page.getByTestId("member-menu-panel"));
  await page.getByTestId("resend-member-invite").click();
  await expect.poll(async () => await capturedLink(request, viewerEmail, "team_invite")).not.toBe(firstInvite);
  const inviteUrl = await capturedLink(request, viewerEmail, "team_invite");
  await expect(page.getByTestId("team-seat-usage")).toContainText("2 of 10");

  const viewerContext = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width: 360, height: 800 } });
  try {
    const viewer = await viewerContext.newPage();
    await viewer.goto(inviteUrl);
    await viewer.getByTestId("invite-sign-in").click();
    await signIn(viewer, viewerEmail, request);
    await expect(viewer.getByTestId("invite-accept")).toBeVisible();
    await viewer.getByTestId("invite-accept").click();
    await openAccountMenu(viewer);
    await expect(viewer.getByTestId("account-switcher")).toHaveValue(ownerId);
    await closeDialog(viewer, "account-menu-sheet");
    await openDashboardCard(viewer.getByTestId(`code-details-${codeId}`));
    await expect(viewer.getByTestId(`code-details-${codeId}`)).toBeVisible();
    expect(await viewer.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    // Explicitly switch away and back. The viewer stays a separate signed-in user.
    await viewer.goto("/dashboard");
    await openAccountMenu(viewer);
    const options = await viewer.getByTestId("account-switcher").evaluate((el: HTMLSelectElement) => [...el.options].map(o => o.value));
    await viewer.getByTestId("account-switcher").selectOption(options.find(value => value !== ownerId)!);
    await viewer.getByTestId("switch-account").click();
    await expect(viewer.locator(`[data-testid="code-card"][data-code-id="${codeId}"]`)).toHaveCount(0);
    await expect(viewer.getByTestId("account-menu-sheet")).toBeHidden();
    await openAccountMenu(viewer);
    await viewer.getByTestId("account-switcher").selectOption(ownerId);
    await viewer.getByTestId("switch-account").click();
    const sharedCard = viewer.getByTestId(`code-details-${codeId}`);
    await expect(viewer.getByTestId("credits-balance")).toHaveAttribute("data-balance", credits);
    await expect(viewer.getByTestId("buy-code-packs")).toHaveCount(0);
    await expect(viewer.getByTestId("make-account-codes")).toHaveCount(0);
    await openDashboardCard(sharedCard);
    await expect(sharedCard).toBeVisible();
    for (const id of ["edit-code", "design-code", "archive-code", "assign-client", "transfer-code"]) {
      await expect(sharedCard.getByTestId(id)).toHaveCount(0);
    }

    // Replaying the legitimate owner's request with the viewer's session must fail server-side.
    const headers = ownerAction.headers();
    const replay = await viewerContext.request.post(`/dashboard/codes/${codeId}`, {
      data: ownerAction.postDataBuffer()!,
      headers: { "next-action": headers["next-action"], "content-type": headers["content-type"], origin: "http://localhost:3000", accept: "text/x-component" },
    });
    expect(await replay.text()).toContain("Your role in this account does not allow this.");
    expect((await admin.from("codes").select("name,owner_id,status,destination").eq("id", codeId).single()).data)
      .toMatchObject({ name: "Final menu", owner_id: ownerId, status: "active", destination: "https://example.com/menu" });

    await viewer.goto(`/dashboard/scans/${codeId}`);
    await viewer.getByTestId("scans-menu").click();
    await expect(viewer.getByTestId("toggle-counting")).toHaveCount(0);
    await viewer.goto("/dashboard/bulk");
    await expect(viewer.getByTestId("bulk-not-allowed")).toBeVisible();
    await expect(viewer.getByTestId("bulk-create-form")).toHaveCount(0);
    const zip = await viewerContext.request.get("/dashboard/export");
    expect(zip.ok()).toBe(true);
    expect(zip.headers()["content-type"]).toBe("application/zip");
    await viewer.goto(detail);
    await expect(viewer.getByTestId("client-report-row")).toHaveCount(1);
    await openSheet(viewer.getByTestId("client-menu"), viewer.getByTestId("client-menu-panel"));
    await expect(viewer.getByTestId("print-report")).toBeVisible();
    await expect(viewer.getByTestId("edit-client")).toHaveCount(0);
    await expect(viewer.getByTestId("archive-client")).toHaveCount(0);
    await viewer.keyboard.press("Escape");
    expect((await viewerContext.request.get(`${detail}/report`)).ok()).toBe(true);
    await viewer.goto("/dashboard/team");
    await expect(viewer.getByTestId("invite-member-form")).toHaveCount(0);
    await expect(viewer.getByTestId("open-invite")).toHaveCount(0);
    await viewer.goto("/dashboard/clients");
    await expect(viewer.getByTestId("create-client-form")).toHaveCount(0);
    await expect(viewer.getByTestId("open-add-client")).toHaveCount(0);

    // The owner can change a joined viewer to editor; editors still cannot manage team or clients.
    await page.reload();
    await expect(member).toHaveAttribute("data-state", "joined");
    await openSheet(member.getByTestId("member-menu"), page.getByTestId("member-menu-panel"));
    await openSheet(page.getByTestId("open-change-role"), page.getByTestId("change-role-sheet"));
    await page.getByTestId("member-role-editor").check();
    await page.getByTestId("change-member-role").click();
    await expect(member).toHaveAttribute("data-role", "editor");
    await viewer.goto("/dashboard");
    await openDashboardCard(sharedCard);
    await expect(sharedCard.getByTestId("edit-code")).toBeVisible();
    await viewer.goto("/dashboard/team");
    await expect(viewer.getByTestId("invite-member-form")).toHaveCount(0);
    await expect(viewer.getByTestId("open-invite")).toHaveCount(0);
    await viewer.goto("/dashboard/clients");
    await expect(viewer.getByTestId("create-client-form")).toHaveCount(0);
    await expect(viewer.getByTestId("open-add-client")).toHaveCount(0);
    await openSheet(member.getByTestId("member-menu"), page.getByTestId("member-menu-panel"));
    await openSheet(page.getByTestId("remove-member"), page.getByTestId("remove-member-question"));
    // One tap only asks; the member stays until the person says yes.
    await expect(page.getByTestId("remove-member-keep")).toBeFocused();
    await page.getByTestId("remove-member-keep").click();
    await expect(member.getByTestId("member-menu")).toBeFocused();
    await openSheet(member.getByTestId("member-menu"), page.getByTestId("member-menu-panel"));
    await openSheet(page.getByTestId("remove-member"), page.getByTestId("remove-member-question"));
    await page.getByTestId("remove-member-yes").click();
    await expect(member).toHaveCount(0);
    await viewer.goto("/dashboard");
    await expect(sharedCard).toHaveCount(0);
  } finally { await viewerContext.close(); }
});

test("free account sees plan notes and cannot create team or clients", async ({ page, request }, info) => {
  const email = uniqueEmail(`free-workspace-${info.project.name}`);
  await page.goto("/login");
  await signIn(page, email, request);
  await page.goto("/dashboard/team");
  await expect(page.getByTestId("team-plan-note")).toBeVisible();
  await expect(page.getByTestId("invite-member-form")).toHaveCount(0);
  await expect(page.getByTestId("open-invite")).toHaveCount(0);
  await page.goto("/dashboard/clients");
  await expect(page.getByTestId("clients-plan-note")).toBeVisible();
  await expect(page.getByTestId("create-client-form")).toHaveCount(0);
  await expect(page.getByTestId("open-add-client")).toHaveCount(0);
});
