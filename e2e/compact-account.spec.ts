import { randomUUID } from "node:crypto";
import type { ChildProcess } from "node:child_process";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Page, type TestInfo } from "@playwright/test";
import { BASE_URL, startCompactBaseline } from "./compact-baseline";
import { buyCode, localDb, openCardRow, openDashboardCard, sendStripeEvent, signInBuyer, uniqueEmail } from "./helpers";

const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];
let baseline: ChildProcess;

test.beforeAll(async ({}, info) => {
  info.setTimeout(420_000);
  baseline = await startCompactBaseline();
});
test.afterAll(async () => {
  if (baseline && baseline.exitCode === null) {
    await new Promise<void>(resolve => { baseline.once("exit", () => resolve()); baseline.kill(); });
  }
});

async function ready(page: Page, marker?: string) {
  if (marker) await expect(page.getByTestId(marker).first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const banner = page.getByTestId("cookie-reject");
  if (await banner.isVisible()) await banner.click();
}
async function screenshot(page: Page, info: TestInfo, name: string) {
  const file = info.outputPath(`${name}.png`);
  await page.screenshot({ path: file, animations: "disabled", fullPage: true });
  await info.attach(name, { path: file, contentType: "image/png" });
}
async function audit(page: Page, info: TestInfo, name: string, axe = true) {
  const width = page.viewportSize()!.width;
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), `${name} must fit`).toBeLessThanOrEqual(width);
  if (!axe) return;
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  await info.attach(`axe-${name}`, {
    body: JSON.stringify({ violations: results.violations, incomplete: results.incomplete }, null, 2),
    contentType: "application/json",
  });
  expect.soft(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), name).toEqual([]);
}
async function visit(page: Page, path: string, marker?: string) {
  const response = await page.goto(path, { waitUntil: "load" });
  expect(response?.ok(), path).toBeTruthy();
  await ready(page, marker);
  expect(new URL(page.url()).pathname).toBe(new URL(path, "http://localhost:3000").pathname);
}
async function compare(page: Page, before: Page, info: TestInfo, path: string, name: string, marker?: string, baselineMarker: string | null | undefined = marker) {
  await visit(before, BASE_URL + path, baselineMarker ?? undefined);
  await screenshot(before, info, `${name}-before-${page.viewportSize()!.width}`);
  await visit(page, path, marker);
  await screenshot(page, info, `${name}-after-${page.viewportSize()!.width}`);
  await audit(page, info, name);
}
async function open(page: Page, id: string) {
  const summary = page.getByTestId(id).first();
  await expect(summary).toBeVisible();
  if (!await summary.evaluate(el => (el.closest("details") as HTMLDetailsElement).open)) await summary.click();
}
async function close(page: Page, id: string) {
  const summary = page.getByTestId(id).first();
  await expect(summary).toBeVisible();
  if (await summary.evaluate(el => (el.closest("details") as HTMLDetailsElement).open)) await summary.click();
}
async function captured(request: APIRequestContext, email: string, kind: "team_invite" | "code_transfer") {
  let link = "";
  await expect.poll(async () => {
    const result = await request.get(`http://localhost:12111/__emails/latest?to=${encodeURIComponent(email)}&kind=${kind}`);
    if (result.ok()) {
      const body = await result.json();
      link = new RegExp(`http://localhost:3000/(?:invite|transfer)/[A-Za-z0-9_-]{43}`).exec(body.text ?? "")?.[0] ?? "";
    }
    return link;
  }).not.toBe("");
  return new URL(link).pathname;
}
const currentPath = (page: Page) => new URL(page.url()).pathname + new URL(page.url()).search;

test("C-23 account: real before/after screenshots, disclosures, WCAG and translated phone widths", async ({ page, context, browser, request }, info) => {
  test.setTimeout(360_000);
  const width = info.project.name === "mobile" ? 360 : 1280;
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const before = await context.newPage();
  await before.setViewportSize({ width, height: 800 });
  await before.emulateMedia({ reducedMotion: "reduce" });
  const db = localDb();
  const email = uniqueEmail("compact-account");
  const viewer = uniqueEmail("compact-viewer");
  const recipient = uniqueEmail("compact-recipient");
  try {
    await page.goto("/create");
    await ready(page, "create-consent");
    const slug = await buyCode(page, "https://example.com/compact-account-menu", email);
    await compare(page, before, info, currentPath(page), "create-done", "code-ready");
    const createDone = currentPath(page);
    const sessionId = new URL(page.url()).searchParams.get("session_id")!;
    expect((await sendStripeEvent(request, "checkout.session.completed", { id: sessionId, object: "checkout.session", mode: "payment" })).ok()).toBeTruthy();
    await page.goto("/packs");
    await page.getByTestId("pack-consent-pack_10").check();
    await page.getByTestId("pack-checkout-pack_10").click();
    await page.getByTestId("fake-email").fill(email);
    await page.getByTestId("fake-pay").click();
    await expect(page.getByTestId("pack-ready")).toBeVisible();
    const packDone = currentPath(page);
    await compare(page, before, info, packDone, "packs-done", "pack-ready", null);
    await page.goto("/pricing");
    await page.getByTestId("subscription-consent-agency").check();
    await page.getByTestId("subscribe-agency").click();
    await page.getByTestId("fake-email").fill(email);
    await page.getByTestId("fake-pay").click();
    await expect(page.getByTestId("subscription-ready")).toBeVisible();
    const pricingDone = currentPath(page);
    await compare(page, before, info, pricingDone, "pricing-done", "subscription-ready");
    await signInBuyer(context, email);

    const user = await db.rpc("billing_user_id_by_email", { p_email: email });
    expect(user.error).toBeNull();
    const code = await db.from("codes").select("id").eq("slug", slug).single();
    expect(code.error).toBeNull();
    const codeId = code.data!.id as string;
    const order = await db.from("orders").select("id").eq("code_id", codeId).single();
    expect(order.error).toBeNull();
    const receipt = `/dashboard/receipts/${order.data!.id}`;

    await visit(page, "/dashboard/team", "team-owner");
    await page.getByTestId("invite-member-email").fill(viewer);
    await page.getByTestId("invite-member").click();
    await expect(page.getByTestId("team-member")).toHaveAttribute("data-state", "invited");
    const invitePath = await captured(request, viewer, "team_invite");
    await compare(page, before, info, "/dashboard/team", "team", "team-member");
    await open(page, "team-member-toggle");
    await audit(page, info, "team-open");
    await screenshot(page, info, `team-open-after-${width}`);

    await visit(page, "/dashboard/clients", "client-usage");
    await page.getByTestId("client-name").fill("Example customer");
    await page.getByTestId("create-client").click();
    await expect(page.getByTestId("client-row")).toBeVisible();
    const detail = (await page.getByTestId("client-detail").getAttribute("href"))!;
    expect((await db.from("codes").update({ client_id: detail.split("/").pop() }).eq("id", codeId)).error).toBeNull();
    expect((await db.from("scan_daily").insert({
      code_id: codeId, day: new Date().toISOString().slice(0, 10), country: "IE", device: "mobile", os: "ios", scans: 5,
    })).error).toBeNull();
    await compare(page, before, info, "/dashboard/clients", "clients-closed", "client-row");
    await expect(page.getByTestId("client-title")).toHaveText("Example customer");
    if (width === 360) await expect(page.getByTestId("client-detail")).toBeHidden();
    else {
      await expect(page.getByTestId("client-detail")).toBeVisible();
      await close(page, "client-toggle");
      await audit(page, info, "clients-desktop-closed");
    }
    await open(page, "client-toggle");
    await open(page, "edit-client");
    await audit(page, info, "clients-open");
    await screenshot(page, info, `clients-open-after-${width}`);
    await compare(page, before, info, detail, "client-report", "client-report-row");

    await visit(page, "/dashboard/domains", "domains-usage");
    const host = `go.c${randomUUID().replaceAll("-", "").slice(0, 12)}.com`;
    await page.getByTestId("domain-input").fill(host);
    await page.getByTestId("domain-add").click();
    await expect(page.getByTestId("domain-card")).toHaveAttribute("data-state", "waiting_dns");
    await compare(page, before, info, "/dashboard/domains", "domains-waiting-open", "domain-card");
    await expect(page.getByTestId("domain-check")).toBeVisible();
    await open(page, "domain-remove-open");
    await audit(page, info, "domains-remove-open");
    await close(page, "domain-toggle");
    await audit(page, info, "domains-waiting-closed");
    await open(page, "domain-toggle");
    const target = await db.from("custom_domains").select("token").eq("hostname", host).single();
    expect(target.error).toBeNull();
    expect((await request.post("http://localhost:12113/__set", { data: { hostname: host, cname: `${target.data!.token}.customers.ltqr.net` } })).ok()).toBeTruthy();
    await page.getByTestId("domain-check").click();
    await expect(page.getByTestId("domain-card")).toHaveAttribute("data-state", "issuing");
    expect((await request.post("http://localhost:12113/__set", { data: { hostname: host, answers: true } })).ok()).toBeTruthy();
    await page.getByTestId("domain-check").click();
    await expect(page.getByTestId("domain-card")).toHaveAttribute("data-state", "active");
    await expect(page.getByTestId("domain-use-all")).toBeHidden();
    await compare(page, before, info, "/dashboard/domains", "domains-connected-closed", "domain-card");
    await open(page, "domain-toggle");
    await audit(page, info, "domains-connected-open");
    await screenshot(page, info, `domains-connected-open-after-${width}`);

    await visit(page, "/dashboard/brand-kits", "brand-kit-usage");
    await page.getByTestId("brand-kit-name").fill("Example colours");
    await page.getByTestId("brand-kit-create").click();
    await expect(page.getByTestId("brand-kit-row")).toBeVisible();
    await compare(page, before, info, "/dashboard/brand-kits", "brand-kits-closed", "brand-kit-row");
    await expect(page.getByTestId("brand-kit-rename-name")).toBeHidden();
    await open(page, "brand-kit-toggle");
    await audit(page, info, "brand-kits-open");
    await screenshot(page, info, `brand-kits-open-after-${width}`);

    await visit(page, "/dashboard/api", "api-key-name");
    await page.getByTestId("api-key-name").fill("Example integration");
    await page.getByTestId("api-key-create").click();
    await expect(page.getByTestId("api-key-secret")).toBeVisible();
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "http://localhost:3000" });
    await page.getByTestId("api-key-secret-copy").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe((await page.getByTestId("api-key-secret").textContent())!.trim());
    await audit(page, info, "api-new-key");
    await page.getByTestId("webhook-url").fill("https://example.com/ltqr-webhook");
    await page.getByTestId("webhook-create").click();
    await expect(page.getByTestId("webhook-secret")).toBeVisible();
    await audit(page, info, "api-new-webhook");
    await screenshot(page, info, `api-test-secrets-visible-after-${width}`);
    await compare(page, before, info, "/dashboard/api", "api", "api-key-name");
    await open(page, "api-key-toggle");
    await open(page, "api-webhook-toggle");
    await audit(page, info, "api-open");
    await screenshot(page, info, `api-open-after-${width}`);

    await compare(page, before, info, "/dashboard/bulk", "bulk-closed", "bulk-create-form");
    await open(page, "bulk-format-toggle");
    await audit(page, info, "bulk-open");
    await screenshot(page, info, `bulk-open-after-${width}`);
    await compare(page, before, info, "/dashboard/receipts", "receipts", "receipt-row");
    await compare(page, before, info, receipt, "receipt-detail", "receipt-print", null);
    const scans = `/dashboard/scans/${codeId}`;
    await compare(page, before, info, scans, "scans", "scans-daily-csv");
    await open(page, "scans-table-toggle");
    await audit(page, info, "scans-open");
    await screenshot(page, info, `scans-open-after-${width}`);

    await page.goto("/dashboard");
    const card = page.getByTestId(`code-details-${codeId}`);
    await openDashboardCard(card);
    await openCardRow(card, "transfer-code");
    await card.getByTestId("transfer-email").fill(recipient);
    await card.getByTestId("send-transfer").click();
    await expect(page.getByTestId("open-transfer")).toContainText(recipient);
    const transferPath = await captured(request, recipient, "code_transfer");
    for (const [path, who, name] of [[invitePath, viewer, "invite"], [transferPath, recipient, "transfer"]] as const) {
      const guest = await browser.newContext({ baseURL: "http://localhost:3000", viewport: { width, height: 800 }, reducedMotion: "reduce" });
      try {
        const a = await guest.newPage(), b = await guest.newPage();
        await compare(a, b, info, path, `${name}-signed-out`, `${name}-sign-in`);
        await signInBuyer(guest, who);
        await compare(a, b, info, path, `${name}-accept`, `${name}-accept`);
        if (width === 360) for (const lang of ["de", "uk"]) {
          await visit(a, `/${lang}${path}`, `${name}-accept`);
          await audit(a, info, `${lang}-${name}-accept`, false);
        }
      } finally { await guest.close(); }
    }

    if (width === 360) {
      for (const lang of ["de", "uk"]) {
        for (const [path, marker, toggle] of [
          ["/dashboard/team", "team-member", "team-member-toggle"],
          ["/dashboard/clients", "client-row", "client-toggle"],
          [detail, "client-report-row", ""],
          ["/dashboard/domains", "domain-card", "domain-toggle"],
          ["/dashboard/brand-kits", "brand-kit-row", "brand-kit-toggle"],
          ["/dashboard/api", "api-key-name", "api-key-toggle"],
          ["/dashboard/bulk", "bulk-create-form", "bulk-format-toggle"],
          ["/dashboard/receipts", "receipt-row", ""],
          [receipt, "receipt-print", ""],
          [scans, "scans-daily-csv", "scans-table-toggle"],
          [createDone, "code-ready", ""], [packDone, "pack-ready", ""], [pricingDone, "subscription-ready", ""],
        ]) {
          await visit(page, `/${lang}${path}`, marker);
          await audit(page, info, `${lang}-${marker}`, false);
          if (toggle) { await open(page, toggle); await audit(page, info, `${lang}-${marker}-open`, false); }
        }
      }
    }
  } finally { await before.close(); }
});

test("C-23 admin: every page before/after, accessibility and internal scrolling", async ({ page, context }, info) => {
  test.setTimeout(240_000);
  const width = info.project.name === "mobile" ? 360 : 1280;
  await page.setViewportSize({ width, height: 800 });
  const before = await context.newPage();
  await before.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await before.emulateMedia({ reducedMotion: "reduce" });
  const db = localDb();
  const email = uniqueEmail("compact-admin");
  await signInBuyer(context, email);
  const user = await db.rpc("billing_user_id_by_email", { p_email: email });
  expect(user.error).toBeNull();
  expect((await db.from("admin_members").insert({ user_id: user.data })).error).toBeNull();
  const buyerEmail = uniqueEmail("compact-invoice");
  const buyer = await db.auth.admin.createUser({ email: buyerEmail, email_confirm: true });
  expect(buyer.error).toBeNull();
  const userId = buyer.data.user!.id;
  const codeId = randomUUID(), orderId = randomUUID(), invoiceId = randomUUID(), reportId = randomUUID(), waitlistId = randomUUID();
  const slug = `compact-${randomUUID().replaceAll("-", "").slice(0, 15)}`;
  const now = new Date().toISOString();
  expect((await db.from("codes").insert({
    id: codeId, owner_id: userId, slug, name: "Example code", destination: "https://example.com/long-destination", status: "active", paid_at: now,
  })).error).toBeNull();
  expect((await db.from("orders").insert({
    id: orderId, code_id: codeId, user_id: userId, email: buyerEmail, sku: "permanent_single",
    quantity: 1, status: "paid", paid_at: now, amount_total: 2900, currency: "eur", livemode: false,
  })).error).toBeNull();
  expect((await db.rpc("billing_create_invoice", {
    p_id: invoiceId, p_admin: user.data, p_email: buyerEmail, p_name: "Example Council",
    p_address: {}, p_country: "IE", p_tax_id: null, p_reference: null, p_codes: 10, p_total: 19900,
    p_due: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10), p_livemode: false,
  })).error).toBeNull();
  expect((await db.from("waitlist_signups").insert({ id: waitlistId, email: buyerEmail, plan: "partner", company: "Example Council" })).error).toBeNull();
  expect((await db.from("abuse_reports").insert({ id: reportId, code_id: codeId, slug, category: "other", reporter_email: buyerEmail })).error).toBeNull();
  try {
    for (const [path, name, marker] of [
      ["/admin", "overview", "admin-main"],
      [`/admin/users?q=${encodeURIComponent(buyerEmail)}`, "users", `admin-row-${userId}`],
      [`/admin/orders?q=${encodeURIComponent(buyerEmail)}`, "orders", `admin-row-${orderId}`],
      [`/admin/codes?q=${slug}`, "codes", `admin-row-${codeId}`],
      [`/admin/codes/${codeId}`, "code-detail", "admin-main"],
      ["/admin/invoices", "invoices", `admin-row-${invoiceId}`],
      [`/admin/invoices/${invoiceId}`, "invoice-detail", "invoice-document"],
      [`/admin/waitlist?q=${encodeURIComponent(buyerEmail)}`, "waitlist", `admin-row-${waitlistId}`],
      ["/admin/reports", "reports", `admin-report-${reportId}`],
    ]) {
      await compare(page, before, info, path, `admin-${name}`, marker);
      if (name === "invoices") {
        await open(page, "invoice-new");
        await audit(page, info, "admin-invoices-open");
        await screenshot(page, info, `admin-invoices-open-after-${width}`);
      }
      const table = page.getByTestId("admin-table");
      if (await table.isVisible()) {
        expect(await table.evaluate(el => getComputedStyle(el).overflowX)).toBe("auto");
      }
    }
    const paid = await db.rpc("billing_mark_invoice_paid", {
      p_order: invoiceId, p_admin: user.data, p_user: userId,
      p_received_on: now.slice(0, 10), p_bank_reference: "C23-TEST",
    });
    expect(paid.error).toBeNull();
    expect(paid.data).toBe("paid");
    await compare(page, before, info, `/admin/invoices/${invoiceId}`, "admin-paid-invoice", "invoice-refund");
    await open(page, "invoice-refund-toggle");
    await audit(page, info, "admin-refund-open");
    await screenshot(page, info, `admin-refund-open-after-${width}`);
  } finally { await before.close(); }
});
