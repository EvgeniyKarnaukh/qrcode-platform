import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { localDb, signInBuyer, uniqueEmail } from "./helpers";

const mobileWidth = 360;
const desktopWidth = 1280;

/** Measure the painted line and the table cell's content box, not its padded border box. */
async function expectOneLine(value: Locator, text: string, measureCell = true) {
  await expect(value).toHaveText(text);
  const metrics = await value.evaluate((element) => {
    const css = getComputedStyle(element);
    // Decorative SVGs are not characters of the value. Measure every text node's
    // painted rectangles; retain the cell height and nowrap assertions below.
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const lines: DOMRect[] = [];
    while (walker.nextNode()) {
      if (!walker.currentNode.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      lines.push(...[...range.getClientRects()].filter(rect => rect.width > 0));
    }
    // Border-collapse contributes half a border at each edge; allow 1px rounding below.
    const contentHeight = element.getBoundingClientRect().height -
      parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) -
      parseFloat(css.borderTopWidth) - parseFloat(css.borderBottomWidth);
    return {
      whiteSpace: css.whiteSpace,
      lineTops: [...new Set(lines.map(rect => Math.round(rect.top)))],
      contentHeight,
      lineHeight: parseFloat(css.lineHeight),
    };
  });
  expect(metrics.whiteSpace, text).toBe("nowrap");
  expect(metrics.lineTops, text).toHaveLength(1);
  if (measureCell) expect(Math.abs(metrics.contentHeight - metrics.lineHeight), text).toBeLessThanOrEqual(1);
}

async function expectPageFits(page: Page, width: number) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

async function expectLocalScroll(container: Locator, page: Page, width: number) {
  const size = await container.evaluate(element => ({
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
    overflowX: getComputedStyle(element).overflowX,
  }));
  expect(size.overflowX).toBe("auto");
  expect(size.clientWidth).toBeLessThanOrEqual(width);
  if (width === mobileWidth) {
    expect(size.scrollWidth).toBeGreaterThan(size.clientWidth);
    // The full untruncated value is available by scrolling the box, even on a phone.
    await container.evaluate(element => { element.scrollLeft = element.scrollWidth; });
    expect(await container.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    await container.evaluate(element => { element.scrollLeft = 0; });
  }
  await expectPageFits(page, width);
}

/**
 * Reproduce the exact previous layout classes (main d262774) on the same live fixture
 * DOM solely for the comparison screenshot. The app is then reloaded and all assertions
 * are against the unmodified PR render. No production code, CSS or data is mocked.
 */
async function captureBeforeAfter(page: Page, name: string, info: TestInfo) {
  const area = page.getByTestId("admin-table");
  const originalClasses: Record<string, string> = {
    "admin-table": "overflow-x-auto rounded-card border border-line bg-surface",
    "admin-main": "mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-8 print:max-w-none print:p-0",
    "admin-nav-email": "ml-auto text-sm text-muted",
    "admin-email": "break-all",
    "admin-destination": "max-w-[28rem] break-all",
    "admin-invoice-email": "block text-sm break-all text-muted",
    "admin-link-cell": name === "codes" ? "font-mono" : "",
    "admin-link": name === "invoices" ? "font-mono" : "",
    "admin-order-status": "",
    "admin-code-status": "",
  };
  const capture = async (version: "before" | "after") => {
    await area.evaluate(element => element.scrollIntoView({ block: "start" }));
    const file = info.outputPath(`admin-${name}-360-${version}.png`);
    await page.screenshot({ path: file, animations: "disabled" });
    await info.attach(`admin-${name}-360-${version}`, { path: file, contentType: "image/png" });
  };
  for (const [id, className] of Object.entries(originalClasses)) {
    await page.getByTestId(id).evaluateAll((elements, value) => {
      for (const element of elements) element.setAttribute("class", value);
    }, className);
  }
  await capture("before");
  await page.reload({ waitUntil: "load" });
  await expect(area).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await capture("after");
}

test("admin tables keep emails and links on one line, scroll locally and fit the viewport", async ({ page, context }, info) => {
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
    if (width === mobileWidth) await captureBeforeAfter(page, item.name, info);
    const table = page.getByTestId("admin-table");
    const emailValue = row.getByTestId(item.name === "invoices" ? "admin-invoice-email" : "admin-email");
    await expectOneLine(emailValue, email, item.name !== "waitlist");
    if (item.link) {
      const link = row.getByTestId("admin-link");
      // Inline anchors inherit nowrap from their cells; the cell measures the line height.
      await expectOneLine(link, item.link, false);
      await expect(link).toHaveAttribute("href", item.href!);
      const cell = row.getByTestId("admin-link-cell");
      const content = item.name === "orders" ? "permanent_single ×1" : item.link;
      // The order product includes an inline anchor and quantity; its cell still has only one line.
      await expect(cell).toHaveText(content);
      const one = await cell.evaluate(element => {
        const s = getComputedStyle(element);
        return Math.abs(element.getBoundingClientRect().height -
          parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) -
          parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth) - parseFloat(s.lineHeight));
      });
      expect(one).toBeLessThanOrEqual(1);
    }
    if (item.name === "codes") await expectOneLine(row.getByTestId("admin-destination"), destination);
    await expectLocalScroll(table, page, width);
    if (width === mobileWidth) {
      await table.focus();
      await expect(table).toBeFocused();
    }
  }

  await page.goto("/admin/reports");
  const report = page.getByTestId(`admin-report-${reportId}`);
  await expect(report).toBeVisible();
  await expectOneLine(report.getByTestId("admin-report-email"), email);
  await expectOneLine(report.getByTestId("admin-report-destination"), destination);
  await expectLocalScroll(report.getByTestId("admin-report-values"), page, width);
});
