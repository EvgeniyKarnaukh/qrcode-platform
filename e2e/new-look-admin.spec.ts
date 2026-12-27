import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { buyCode, localDb, openSheet, scan, signInBuyer, uniqueEmail } from "./helpers";
import { captureC27 as captureAny, dismissCookies } from "./new-look-c27-helpers";

/** The page streams in: wait for it, or the picture and axe would see an empty screen. */
async function captureC27(page: Page, name: string) {
  await expect(page.getByTestId("admin-main").filter({ visible: true })).toBeVisible();
  await captureAny(page, name);
}

async function adminSession(page: Page) {
  const db = localDb(), email = uniqueEmail("new-admin");
  await signInBuyer(page.context(), email);
  const admin = await db.rpc("billing_user_id_by_email", { p_email: email });
  expect(admin.error).toBeNull();
  expect((await db.from("admin_members").insert({ user_id: admin.data })).error).toBeNull();
  return { db, email, id: admin.data };
}

const routes = ["/admin", "/admin/reports", "/admin/codes", "/admin/orders", "/admin/invoices", "/admin/invoices/new", "/admin/cancellations", "/admin/users", "/admin/waitlist", "/admin/codes/00000000-0000-0000-0000-000000000001", "/admin/invoices/00000000-0000-0000-0000-000000000001"];

test("every admin address is guarded before and after signing in without admin rights", async ({ page, context }) => {
  test.setTimeout(180_000);
  for (const route of routes) {
    await page.goto(route);
    await expect(page.getByTestId("admin-main")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  }
  await signInBuyer(context, uniqueEmail("non-admin"));
  for (const route of routes) {
    await page.goto(route);
    await expect(page.getByTestId("admin-main")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  }
});

test("admin navigation, sequential report decisions and code confirmation", async ({ page, request }, info) => {
  test.setTimeout(180_000);
  const slug = await buyCode(page, "https://example.com/abuse-test", uniqueEmail("admin-reported"));
  const db = localDb();
  const result = await db.from("codes").select("id").eq("slug", slug).single();
  expect(result.error).toBeNull();
  const codeId = result.data!.id;
  await adminSession(page);
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  const ids = [randomUUID(), randomUUID(), randomUUID()];
  for (const [i,id] of ids.entries()) {
    expect((await db.from("abuse_reports").insert({ id, code_id: codeId, slug, category: "other", details: "Check this link", due_at: new Date(Date.UTC(2020,0,i+1)).toISOString() })).error).toBeNull();
  }
  const status = async () => (await db.from("codes").select("status").eq("id",codeId).single()).data!.status;
  const reportStatus = async (id: string) => (await db.from("abuse_reports").select("status").eq("id",id).single()).data!.status;
  await page.goto("/admin"); await dismissCookies(page); await captureC27(page,"admin-today");
  for (const route of ["/admin/codes", "/admin/orders", "/admin/users", "/admin/waitlist", "/admin/invoices"]) {
    await page.goto(route); await expect(page.getByTestId("admin-main")).toBeVisible(); await captureC27(page,route.split("/").pop()!);
  }
  await page.goto(`/admin/codes/${codeId}`);
  await captureC27(page,"admin-code");
  await openSheet(page.getByTestId("admin-code-pause"),page.getByTestId("admin-code-sheet"));
  await captureC27(page,"admin-pause-code");
  await page.getByTestId("admin-action-close").click();
  expect(await status()).toBe("active");
  await page.goto(`/admin/reports?report=${ids[0]}`);
  await expect(page.getByTestId(`admin-report-${ids[0]}`)).toBeVisible();
  const destination = page.getByTestId("admin-report-destination");
  await expect(destination).toHaveText("https://example.com/abuse-test");
  await expect(destination.locator("a")).toHaveCount(0);
  await captureC27(page,"report");
  await page.getByTestId("admin-report-safe").click();
  await expect(page.getByTestId("admin-report-hint")).toBeVisible();
  expect(await reportStatus(ids[0])).toBe("open");
  await captureC27(page,"report-empty-note");
  await page.getByTestId("admin-report-note").fill("Checked the site");
  await page.getByTestId("admin-report-note").press("Enter");
  expect(await reportStatus(ids[0])).toBe("open");
  await page.getByTestId("admin-report-safe").click();
  await expect.poll(() => reportStatus(ids[0])).toBe("dismissed");
  expect(await status()).toBe("active");
  await expect(page.getByTestId(`admin-report-${ids[1]}`)).toBeVisible();
  await page.getByTestId("admin-report-note").fill("Confirmed abusive destination");
  await page.getByTestId("admin-report-pause").click();
  await expect.poll(status).toBe("blocked");
  await expect.poll(() => reportStatus(ids[2])).toBe("actioned");
  expect((await scan(request,`/qr/${slug}`)).status).toBe(410);
  await page.goto(`/admin/reports?report=${ids[0]}`); await captureC27(page,"report-decided");
  for (const filter of ["open","actioned","dismissed","all"]) {
    await page.goto(`/admin/reports?status=${filter}`); await captureC27(page,`reports-${filter}`);
  }
  await page.goto(`/admin/codes/${codeId}`);
  await openSheet(page.getByTestId("admin-code-restore"),page.getByTestId("admin-code-sheet"));
  await captureC27(page,"admin-restore-code");
});

test("new invoice retains refused input and never reuses a submitted form for a new invoice", async ({ page }, info) => {
  test.setTimeout(180_000);
  const { email } = await adminSession(page);
  await page.setViewportSize({ width: info.project.name === "mobile" ? 360 : 1280, height: 800 });
  const newInvoice = async () => {
    await page.goto("/admin/invoices");
    await page.getByTestId("invoice-new").click();
    await expect(page.getByTestId("invoice-name")).toHaveValue("");
  };
  const fill = async (total: string) => {
    for (const [name,value] of Object.entries({ name: "Example Ltd", email, line1: "Main Street", city: "Dublin", codes: "10", total })) await page.getByTestId(`invoice-${name}`).fill(value);
  };
  await newInvoice(); await dismissCookies(page); await captureC27(page,"new-invoice");
  await fill("invalid");
  await page.getByTestId("invoice-submit").click();
  await expect(page.getByTestId("invoice-error")).toBeVisible();
  await expect(page.getByTestId("invoice-name")).toHaveValue("Example Ltd");
  await expect(page.getByTestId("invoice-total")).toHaveValue("invalid");
  await captureC27(page,"new-invoice-refused");
  await page.getByTestId("invoice-total").fill("199");
  await page.getByTestId("invoice-submit").click();
  await expect(page.getByTestId("invoice-notice")).toHaveAttribute("data-notice","created");
  const first = page.url();
  await captureC27(page,"invoice-waiting");
  await openSheet(page.getByTestId("invoice-pay-open"),page.getByTestId("admin-sheet")); await captureC27(page,"invoice-pay");
  await page.keyboard.press("Escape");
  await openSheet(page.getByTestId("invoice-options"),page.getByTestId("invoice-options-panel")); await captureC27(page,"invoice-options");
  await page.getByTestId("invoice-cancel-open").click(); await expect(page.getByTestId("admin-sheet")).toBeVisible();
  await captureC27(page,"invoice-cancel"); await page.keyboard.press("Escape");
  await newInvoice(); await fill("199");
  await page.getByTestId("invoice-submit").click(); await expect(page.getByTestId("invoice-notice")).toHaveAttribute("data-notice","created");
  expect(page.url()).not.toBe(first);
  await openSheet(page.getByTestId("invoice-pay-open"),page.getByTestId("admin-sheet"));
  const payment = page.getByTestId("invoice-pay-form");
  await payment.locator('[name="bankReference"]').fill("SEPA test");
  await payment.locator('[name="confirm"]').check();
  await page.getByTestId("invoice-pay").click();
  await expect(page.getByTestId("invoice-notice")).toHaveAttribute("data-notice","marked-paid");
  await captureC27(page,"invoice-paid");
  await openSheet(page.getByTestId("invoice-options"),page.getByTestId("invoice-options-panel"));
  await page.getByTestId("invoice-refund-open").click();
  await expect(page.getByTestId("invoice-refund")).toBeVisible();
  await captureC27(page,"invoice-refund");
  await page.getByTestId("admin-action-close").click();
  const id = new URL(page.url()).pathname.split("/").pop()!;
  const db = localDb();
  const balance = await db.rpc("billing_user_id_by_email", { p_email: email });
  const credits = await db.rpc("billing_credit_balance", { p_user: balance.data });
  expect(credits.data).toBe(10);
  await page.goBack();
  expect((await db.rpc("billing_credit_balance", { p_user: balance.data })).data).toBe(10);
  await page.goto(`/admin/invoices/${id}`);
});
