import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureC27, dismissCookies } from "./new-look-c27-helpers";
import { localDb, signInBuyer, uniqueEmail } from "./helpers";

const mobileWidth = 360;
const desktopWidth = 1280;

/** Measure the painted line and the table cell's content box, not its padded border box. */
async function expectOneLine(value: Locator) {
  const css = await value.evaluate(element => {
    const style = getComputedStyle(element);
    return { whiteSpace: style.whiteSpace, height: element.getBoundingClientRect().height, lineHeight: parseFloat(style.lineHeight) };
  });
  expect(css.whiteSpace).toBe("nowrap");
  expect(css.height).toBeLessThanOrEqual(css.lineHeight + 1);
}
async function expectPageFits(page: Page, width: number) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

test("admin lists keep values on one line with full details one tap away", async ({ page, context }, info) => {
  test.slow();
  const width = info.project.name === "mobile" ? mobileWidth : desktopWidth;
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Only test-local Supabase: no real admin accounts, payments, or production data.
  const db = localDb();
  const adminEmail = uniqueEmail(`admin-layout-${info.project.name}`);
  const email = uniqueEmail(`long-customer-${info.project.name}`).replace("@example.com", "@long-example-customer-domain.example.com");
  await signInBuyer(context, adminEmail);
  const admin = await db.rpc("billing_user_id_by_email", { p_email: adminEmail });
  expect(admin.error).toBeNull();
  expect(admin.data).toBeTruthy();
  expect((await db.from("admin_members").insert({ user_id: admin.data })).error).toBeNull();

  const buyer = await db.auth.admin.createUser({ email, email_confirm: true });
  expect(buyer.error).toBeNull();
  const userId = buyer.data.user!.id;
  const slug = `layout-${randomUUID().replaceAll("-", "").slice(0, 20)}`;
  const destination = `https://example.com/product/very-long-unbroken-destination-${slug}`;
  const codeId = randomUUID();
  const orderId = randomUUID();
  const invoiceId = randomUUID();
  const waitlistId = randomUUID();
  const reportId = randomUUID();
  const now = new Date().toISOString();
  expect((await db.from("codes").insert({
    id: codeId, owner_id: userId, slug, destination, status: "active", paid_at: now,
  })).error).toBeNull();
  expect((await db.from("orders").insert({
    id: orderId, code_id: codeId, user_id: userId, email, sku: "permanent_single",
    quantity: 1, status: "paid", paid_at: now, amount_total: 2900, currency: "eur", livemode: false,
  })).error).toBeNull();
  const issued = await db.rpc("billing_create_invoice", {
    p_id: invoiceId, p_admin: admin.data, p_email: email, p_name: "Example Council",
    p_address: {}, p_country: "IE", p_tax_id: null, p_reference: null,
    p_codes: 10, p_total: 19900, p_due: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10), p_livemode: false,
  });
  expect(issued.error).toBeNull();
  expect(issued.data).toBe(true);
  expect((await db.from("waitlist_signups").insert({ id: waitlistId, email, plan: "partner", company: "Example Council" })).error).toBeNull();
  expect((await db.from("abuse_reports").insert({ id: reportId, code_id: codeId, slug, category: "other", reporter_email: email })).error).toBeNull();

  const pages = [
    { name: "users", path: `/admin/users?q=${encodeURIComponent(email)}`, row: userId, link: "1", href: `/admin/codes?owner=${userId}` },
    { name: "orders", path: `/admin/orders?q=${encodeURIComponent(email)}&status=paid`, row: orderId, link: "permanent_single", href: `/admin/codes/${codeId}` },
    { name: "codes", path: `/admin/codes?q=${slug}`, row: codeId, link: slug, href: `/admin/codes/${codeId}` },
    { name: "invoices", path: "/admin/invoices", row: invoiceId },
    { name: "waitlist", path: `/admin/waitlist?q=${encodeURIComponent(email)}`, row: waitlistId },
  ];
  for (const item of pages) {
    const response = await page.goto(item.path, { waitUntil: "load" });
    expect(response?.ok(), item.path).toBeTruthy();
    const row = page.getByTestId(`admin-row-${item.row}`);
    await expect(row).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await dismissCookies(page);
    await expect(page.getByTestId("admin-list")).toBeVisible();
    for (const id of ["admin-first","admin-second","admin-right","admin-email","admin-destination","admin-code-status","admin-order-status"]) for (const value of await row.getByTestId(id).all()) await expectOneLine(value);
    await expectPageFits(page, width);
    if (["users", "orders", "waitlist"].includes(item.name)) {
      await row.getByRole("button").click();
      const sheet = page.getByTestId("admin-sheet");
      await expect(sheet).toBeVisible();
      await expect(sheet.getByTestId("admin-email")).toHaveText(email);
      if (item.href) await expect(sheet.getByTestId("admin-link")).toHaveAttribute("href", item.href);
      await expectPageFits(page, width);
      await captureC27(page, `admin-${item.name}-sheet`);
    } else {
      const link = row.getByTestId("admin-link");
      await expect(link).toHaveAttribute("href", item.href ?? `/admin/invoices/${invoiceId}`);
      await link.click();
      // Next keeps the list it came from in the document, hidden.
      await expect(page.getByTestId(item.name === "invoices" ? "admin-invoice-email" : "admin-email").filter({ visible: true })).toHaveText(email);
      if (item.name === "codes") await expect(page.getByTestId("admin-destination").filter({ visible: true })).toHaveText(destination);
      await expectPageFits(page, width);
    }
  }
  await page.goto(`/admin/reports?report=${reportId}`);
  const report = page.getByTestId(`admin-report-${reportId}`);
  await expect(report).toBeVisible();
  await expect(report.getByTestId("admin-report-email")).toHaveText(email);
  await expect(report.getByTestId("admin-report-destination")).toHaveText(destination);
  await expectPageFits(page, width);
});
