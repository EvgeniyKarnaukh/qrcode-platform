import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { signInBuyer, uniqueEmail } from "./helpers";

/** Local Supabase only: signInBuyer refuses any other host before this client is used. */
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

async function userId(email: string): Promise<string | null> {
  const { data, error } = await db().rpc("billing_user_id_by_email", { p_email: email });
  expect(error).toBeNull();
  return data as string | null;
}

async function balance(email: string): Promise<number> {
  const { data, error } = await db().rpc("billing_credit_balance", { p_user: await userId(email) });
  expect(error).toBeNull();
  return data as number;
}

async function issueInvoice(page: Page, buyer: string) {
  await page.goto("/admin/invoices");
  await expect(page.getByTestId("invoice-new")).toBeVisible();
  await page.getByTestId("invoice-new").click();
  for (const [name, value] of Object.entries({
    name: "Example County Council",
    email: buyer,
    line1: "1 Main Street",
    city: "Dublin",
    postalCode: "D01 AB12",
    reference: "PO 2300123",
    codes: "1000",
    total: "6,150",
  })) {
    await page.getByTestId(`invoice-${name}`).fill(value);
  }
  await expect(page.getByTestId("invoice-split")).toContainText("5,000");
  await page.getByTestId("invoice-submit").click();
  await expect(page.getByTestId("invoice-notice")).toHaveAttribute("data-notice", "created");
  return new URL(page.url()).pathname.split("/").pop()!;
}

test("bank transfer invoice: issue, mark paid once, credits and receipt for the customer", async ({ page, context, browser }, info) => {
  const admin = uniqueEmail(`invoice-admin-${info.project.name}`);
  const buyer = uniqueEmail(`invoice-buyer-${info.project.name}`);
  await signInBuyer(context, admin);

  // Not an admin yet: the page does not exist.
  await page.goto("/admin/invoices");
  await expect(page.getByTestId("invoice-form")).toHaveCount(0);
  const adminId = await userId(admin);
  expect((await db().from("admin_members").insert({ user_id: adminId })).error).toBeNull();

  const id = await issueInvoice(page, buyer);
  const invoice = page.getByTestId("invoice-document");
  await expect(invoice).toHaveAttribute("data-status", "open");
  await expect(invoice).toContainText("PO 2300123");
  await expect(page.getByTestId("invoice-document-total")).toHaveText("€6,150.00");
  // An unpaid invoice gives nothing, not even an account.
  expect(await userId(buyer)).toBeNull();

  // A second tab that was open before the payment: its click must not credit twice.
  const stale = await context.newPage();
  await stale.goto(`/admin/invoices/${id}`);
  for (const tab of [page, stale]) {
    await tab.getByTestId("invoice-pay-open").click();
    const form = tab.getByTestId("invoice-pay-form");
    await form.locator('[name="bankReference"]').fill("SEPA 778");
    await form.locator('[name="confirm"]').check();
  }
  await page.getByTestId("invoice-pay").click();
  await expect(page.getByTestId("invoice-notice")).toHaveAttribute("data-notice", "marked-paid");
  await stale.getByTestId("invoice-pay").click();
  await expect(stale.getByTestId("invoice-notice")).toHaveAttribute("data-notice", "already-paid");
  expect(await balance(buyer)).toBe(1000);

  await expect(page.getByTestId("invoice-history")).toContainText(admin);
  await expect(page.getByTestId("invoice-history")).toContainText("SEPA 778");
  const number = (await page.getByRole("heading", { level: 1 }).textContent())!;
  expect(number).toMatch(/^TEST-\d{4}-\d{6}$/);

  // The customer sees the credits, and a receipt with the same number.
  const customer = await browser.newContext();
  await signInBuyer(customer, buyer);
  const receipt = await customer.newPage();
  await receipt.goto(`/dashboard/receipts/${id}`);
  await expect(receipt.getByTestId("receipt-screen").getByText(number)).toBeVisible();
  await expect(receipt.getByTestId("receipt-screen").getByText(/PO 2300123/)).toBeVisible();
  // The customer's account is no admin account.
  await receipt.goto(`/admin/invoices/${id}`);
  await expect(receipt.getByTestId("invoice-document")).toHaveCount(0);
  await customer.close();
});

test("a canceled invoice cannot be paid", async ({ page, context }, info) => {
  const admin = uniqueEmail(`invoice-cancel-${info.project.name}`);
  await signInBuyer(context, admin);
  expect((await db().from("admin_members").insert({ user_id: await userId(admin) })).error).toBeNull();
  const id = await issueInvoice(page, uniqueEmail("invoice-never"));
  await page.getByTestId("invoice-options").click();
  await page.getByTestId("invoice-cancel-open").click();
  await page.getByTestId("invoice-cancel-form").locator('[name="note"]').fill("Wrong amount");
  await page.getByTestId("invoice-cancel-form").getByTestId("admin-action-confirm").click();
  await expect(page.getByTestId("invoice-notice")).toHaveAttribute("data-notice", "canceled");
  await expect(page.getByTestId("invoice-pay-form")).toHaveCount(0);
  // The issued VAT invoice is taken back by a credit note with its own number.
  const note = page.getByTestId("credit-note-document");
  await expect(note).toContainText(/TEST-CN-\d{4}-\d{6}/);
  await expect(note).toContainText("Wrong amount");
  await expect(note).toContainText("€6,150.00");

  const late = await db().rpc("billing_mark_invoice_paid", {
    p_order: id,
    p_admin: await userId(admin),
    p_user: await userId(admin),
    p_received_on: "2026-12-22",
    p_bank_reference: "late",
  });
  expect(late.data).toBe("canceled");
  expect(await balance(admin)).toBe(0);
});

test("database: parallel payments of one invoice credit once, and one form makes one invoice", async ({ context }) => {
  const admin = uniqueEmail("invoice-race");
  await signInBuyer(context, admin);
  const user = await userId(admin);
  const id = randomUUID();
  const create = () =>
    db().rpc("billing_create_invoice", {
      p_id: id, p_admin: user, p_email: admin, p_name: "Race Ltd", p_address: {}, p_country: "IE", p_tax_id: null,
      p_reference: null, p_codes: 10, p_total: 19900, p_due: "2027-01-31", p_livemode: false,
    });
  const created = await Promise.all([create(), create(), create()]);
  expect(created.map((r) => r.data).filter(Boolean)).toHaveLength(1);

  const pay = () =>
    db().rpc("billing_mark_invoice_paid", {
      p_order: id, p_admin: user, p_user: user, p_received_on: "2026-12-22", p_bank_reference: "one transfer",
    });
  const paid = await Promise.all(Array.from({ length: 8 }, pay));
  expect(paid.filter((r) => r.data === "paid")).toHaveLength(1);
  expect(paid.filter((r) => r.data === "already-paid")).toHaveLength(7);
  expect(await balance(admin)).toBe(10);
});

test("a refund removes unused credits and stops only the codes of that invoice", async ({ page, context }, info) => {
  const admin = uniqueEmail(`invoice-refund-${info.project.name}`);
  await signInBuyer(context, admin);
  const user = await userId(admin);
  expect((await db().from("admin_members").insert({ user_id: user })).error).toBeNull();

  const codeIds: string[] = [];
  const orders = [randomUUID(), randomUUID()];
  for (const id of orders) {
    await db().rpc("billing_create_invoice", {
      p_id: id, p_admin: user, p_email: admin, p_name: "Refund Ltd", p_address: {}, p_country: "IE", p_tax_id: null,
      p_reference: null, p_codes: 2, p_total: 5800, p_due: "2027-01-31", p_livemode: false,
    });
    const paid = await db().rpc("billing_mark_invoice_paid", {
      p_order: id, p_admin: user, p_user: user, p_received_on: "2026-12-22", p_bank_reference: "x",
    });
    expect(paid.data).toBe("paid");
  }
  // Credits are spent oldest first: two codes from the first invoice, one from the second.
  for (let i = 0; i < 3; i++) {
    const slug = `inv-${randomUUID().slice(0, 8)}`;
    const code = await db().from("codes")
      .insert({ owner_id: user, slug, destination: "https://example.com/", status: "active", paid_at: new Date().toISOString() })
      .select("id").single<{ id: string }>();
    expect(code.error).toBeNull();
    codeIds.push(code.data!.id);
    expect((await db().rpc("billing_spend_credits", { p_user: user, p_code_ids: [code.data!.id] })).data).toBe(true);
  }
  expect(await balance(admin)).toBe(1);

  await page.goto(`/admin/invoices/${orders[1]}`);
  await page.getByTestId("invoice-options").click();
  await page.getByTestId("invoice-refund-open").click();
  const refund = page.getByTestId("invoice-refund");
  await refund.locator('[name="note"]').fill("Returned 23 Dec");
  await refund.locator('[name="confirm"]').check();
  await refund.getByTestId("admin-action-confirm").click();
  await expect(page.getByTestId("invoice-notice")).toHaveAttribute("data-notice", "refunded");
  await expect(page.getByTestId("invoice-history")).toContainText("Returned 23 Dec");
  await expect(page.getByTestId("credit-note-document")).toContainText(/TEST-CN-\d{4}-\d{6}/);

  expect(await balance(admin)).toBe(0);
  const { data } = await db().from("codes").select("id, status").in("id", codeIds);
  const status = new Map(data!.map((c) => [c.id, c.status]));
  expect(codeIds.map((id) => status.get(id))).toEqual(["active", "active", "refunded"]);
});
