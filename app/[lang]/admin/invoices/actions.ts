"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requestOrigin } from "@/app/_lib/origin";
import { dublinDate, isDate, parseInvoice, type InvoiceField } from "@/modules/billing";
import { cancelInvoice, createInvoice, markInvoicePaid, refundInvoice, sendOrderConfirmation } from "@/modules/billing/server";
import type { AdminInvoiceMessages } from "@/messages/admin-invoices";
import { requireAdminAction } from "../_lib/guard";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const text = (form: FormData, name: string, max = 500) => String(form.get(name) ?? "").trim().slice(0, max);

function back(id: string, notice: keyof AdminInvoiceMessages["notices"], doc?: "credit-note"): never {
  revalidatePath("/[lang]/admin", "layout");
  redirect(`/admin/invoices${UUID.test(id) ? `/${id}` : ""}?notice=${notice}${doc ? `&doc=${doc}` : ""}`);
}

export interface InvoiceFormState {
  error: InvoiceField | null;
  /** What was typed, so a refused form comes back filled in. */
  values: Record<string, string>;
}

export async function createInvoiceAction(_: InvoiceFormState, form: FormData): Promise<InvoiceFormState> {
  const admin = await requireAdminAction();
  const id = text(form, "id");
  if (!UUID.test(id)) back("", "failed");
  const parsed = parseInvoice((field) => text(form, field), new Date());
  if (!parsed.ok) {
    const values = Object.fromEntries([...form.keys()].filter((k) => !k.startsWith("$")).map((k) => [k, text(form, k)]));
    return { error: parsed.field, values };
  }
  back(id, (await createInvoice(id, parsed.invoice, admin.id)) ? "created" : "already-created");
}

export async function markPaidAction(form: FormData) {
  const admin = await requireAdminAction();
  const id = text(form, "id");
  if (!UUID.test(id)) back("", "failed");
  const receivedOn = text(form, "receivedOn");
  const bankReference = text(form, "bankReference", 200);
  if (!isDate(receivedOn) || receivedOn > dublinDate(new Date()) || !bankReference || form.get("confirm") !== "yes") {
    back(id, "check-payment");
  }
  const result = await markInvoicePaid({ orderId: id, adminId: admin.id, receivedOn, bankReference });
  if (result === "not-found") back("", "failed");
  if (result !== "paid") back(id, result);
  // The credits are already on the account; a failed email must not look like a failed payment.
  back(id, (await emailReceipt(id)) ? "marked-paid" : "email-failed");
}

export async function sendReceiptAction(form: FormData) {
  await requireAdminAction();
  const id = text(form, "id");
  if (!UUID.test(id)) back("", "failed");
  back(id, (await emailReceipt(id)) ? "email-sent" : "failed");
}

export async function cancelInvoiceAction(form: FormData) {
  const admin = await requireAdminAction();
  const id = text(form, "id");
  const note = text(form, "note");
  if (!UUID.test(id)) back("", "failed");
  if (!note) back(id, "note-required");
  if (!(await cancelInvoice(id, admin.id, note))) back(id, "failed");
  back(id, "canceled", "credit-note");
}

export async function refundInvoiceAction(form: FormData) {
  const admin = await requireAdminAction();
  const id = text(form, "id");
  const note = text(form, "note");
  if (!UUID.test(id)) back("", "failed");
  if (!note || form.get("confirm") !== "yes") back(id, "check-refund");
  let done: boolean;
  try {
    done = await refundInvoice(id, admin.id, note);
  } catch (error) {
    console.error("[invoice] refund failed", error);
    back(id, "refund-incomplete");
  }
  if (!done) back(id, "failed");
  back(id, "refunded", "credit-note");
}

async function emailReceipt(orderId: string): Promise<boolean> {
  try {
    const result = await sendOrderConfirmation(orderId, await requestOrigin());
    return result === "sent" || result === "already-sent";
  } catch (error) {
    console.error("[invoice] receipt email failed", error);
    return false;
  }
}
