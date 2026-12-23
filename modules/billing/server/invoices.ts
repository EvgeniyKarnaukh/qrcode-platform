import "server-only";
import { ensureAccountForEmail } from "@/modules/auth/server";
import { stopCodeForPayment } from "@/modules/codes/server";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import { bankDetailLines, INVOICE_SKU, type InvoiceInput } from "../domain/invoice.ts";
import { addressLines, splitVat, VAT_RATE_PERCENT, type StoredAddress } from "../domain/receipt.ts";
import { codeIdsPaidFrom } from "./credits.ts";
import { isLiveMode } from "./stripe.ts";

/**
 * Invoices paid by bank transfer. An admin issues one, the customer pays into our bank
 * account, the admin marks it paid, and only then the account gets its code credits.
 * Every step is one database function, so it happens once and leaves who and when.
 */

export interface BankInvoice {
  orderId: string;
  number: string;
  status: "open" | "overdue" | "paid" | "canceled" | "refunded" | "disputed";
  livemode: boolean;
  issuedAt: string;
  /** YYYY-MM-DD */
  dueOn: string;
  codes: number;
  total: number;
  net: number;
  vat: number;
  vatRatePercent: number;
  currency: string;
  buyer: { email: string; name: string; address: string[]; country: string | null; taxId: string | null; reference: string | null };
  createdBy: string | null;
  paid: { by: string | null; at: string; receivedOn: string; bankReference: string; emailSentAt: string | null } | null;
  canceled: { by: string | null; at: string; note: string } | null;
  refunded: { by: string | null; at: string; note: string } | null;
  /** Takes the invoice back: issued when it is canceled or fully refunded. */
  creditNote: { number: string; issuedAt: string; reason: string } | null;
}

interface Row {
  order_id: string;
  due_on: string;
  created_by: string | null;
  marked_paid_by: string | null;
  marked_paid_at: string | null;
  received_on: string | null;
  bank_reference: string | null;
  canceled_by: string | null;
  canceled_at: string | null;
  cancel_note: string | null;
  refunded_by: string | null;
  refunded_at: string | null;
  refund_note: string | null;
  credit_note_number: string | null;
  orders: {
    status: "open" | "paid" | "refunded" | "disputed" | "expired";
    receipt_number: string;
    receipt_issued_at: string;
    livemode: boolean;
    quantity: number;
    amount_total: number;
    currency: string;
    email: string;
    buyer_name: string;
    buyer_address: StoredAddress | null;
    buyer_country: string | null;
    buyer_tax_id: string | null;
    buyer_reference: string | null;
    purchase_email_sent_at: string | null;
  };
}

const COLUMNS =
  "order_id, due_on, created_by, marked_paid_by, marked_paid_at, received_on, bank_reference, canceled_by, canceled_at, cancel_note, " +
  "refunded_by, refunded_at, refund_note, credit_note_number, " +
  "orders!inner(status, receipt_number, receipt_issued_at, livemode, quantity, amount_total, currency, email, buyer_name, " +
  "buyer_address, buyer_country, buyer_tax_id, buyer_reference, purchase_email_sent_at)";

function toInvoice(row: Row, today: string): BankInvoice {
  const o = row.orders;
  const open = row.due_on < today ? "overdue" : "open";
  return {
    orderId: row.order_id,
    number: o.receipt_number,
    status: o.status === "open" ? open : o.status === "expired" ? "canceled" : o.status,
    livemode: o.livemode,
    issuedAt: o.receipt_issued_at,
    dueOn: row.due_on,
    codes: o.quantity,
    total: o.amount_total,
    ...splitVat(o.amount_total),
    vatRatePercent: VAT_RATE_PERCENT,
    currency: o.currency,
    buyer: {
      email: o.email,
      name: o.buyer_name,
      address: addressLines(o.buyer_address),
      country: o.buyer_country,
      taxId: o.buyer_tax_id,
      reference: o.buyer_reference,
    },
    createdBy: row.created_by,
    paid: row.marked_paid_at
      ? {
          by: row.marked_paid_by,
          at: row.marked_paid_at,
          receivedOn: row.received_on ?? "",
          bankReference: row.bank_reference ?? "",
          emailSentAt: o.purchase_email_sent_at,
        }
      : null,
    canceled: row.canceled_at ? { by: row.canceled_by, at: row.canceled_at, note: row.cancel_note ?? "" } : null,
    refunded: row.refunded_at ? { by: row.refunded_by, at: row.refunded_at, note: row.refund_note ?? "" } : null,
    creditNote: row.credit_note_number
      ? {
          number: row.credit_note_number,
          issuedAt: row.canceled_at ?? row.refunded_at ?? "",
          reason: row.cancel_note ?? row.refund_note ?? "",
        }
      : null,
  };
}

/** Newest first. `today` is the Irish date, for the overdue mark. */
export async function listInvoices(input: { today: string; limit: number; offset: number }): Promise<{ invoices: BankInvoice[]; total: number }> {
  const { data, error, count } = await serviceSupabase()
    .from("bank_invoices")
    .select(COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(input.offset, input.offset + input.limit - 1)
    .returns<Row[]>();
  if (error) throw new Error(`list invoices failed: ${error.message}`);
  return { invoices: (data ?? []).map((row) => toInvoice(row, input.today)), total: count ?? 0 };
}

export async function getInvoice(orderId: string, today: string): Promise<BankInvoice | null> {
  const { data, error } = await serviceSupabase()
    .from("bank_invoices")
    .select(COLUMNS)
    .eq("order_id", orderId)
    .maybeSingle<Row>();
  if (error) throw new Error(`load invoice failed: ${error.message}`);
  return data ? toInvoice(data, today) : null;
}

/** Issues the invoice. False when this form was already sent: `id` belongs to one form. */
export async function createInvoice(id: string, invoice: InvoiceInput, adminId: string): Promise<boolean> {
  const { data, error } = await serviceSupabase().rpc("billing_create_invoice", {
    p_id: id,
    p_admin: adminId,
    p_email: invoice.email,
    p_name: invoice.name,
    p_address: invoice.address,
    p_country: invoice.country,
    p_tax_id: invoice.taxId,
    p_reference: invoice.reference,
    p_codes: invoice.codes,
    p_total: invoice.total,
    p_due: invoice.dueOn,
    p_livemode: isLiveMode(),
  });
  if (error) throw new Error(`create invoice failed: ${error.message}`);
  return data === true;
}

export type MarkPaidResult = "paid" | "already-paid" | "canceled" | "not-found";

/** The money is in our bank account: credits go to the buyer's account, once. */
export async function markInvoicePaid(input: {
  orderId: string;
  adminId: string;
  /** YYYY-MM-DD */
  receivedOn: string;
  bankReference: string;
}): Promise<MarkPaidResult> {
  const db = serviceSupabase();
  const { data: order, error } = await db
    .from("orders")
    .select("email, status")
    .eq("id", input.orderId)
    .eq("sku", INVOICE_SKU)
    .maybeSingle<{ email: string; status: string }>();
  if (error) throw new Error(`load invoice failed: ${error.message}`);
  if (!order) return "not-found";
  if (order.status === "expired") return "canceled";
  if (order.status !== "open") return "already-paid";

  const result = await db.rpc("billing_mark_invoice_paid", {
    p_order: input.orderId,
    p_admin: input.adminId,
    p_user: await ensureAccountForEmail(order.email),
    p_received_on: input.receivedOn,
    p_bank_reference: input.bankReference,
  });
  if (result.error) throw new Error(`mark invoice paid failed: ${result.error.message}`);
  return result.data as MarkPaidResult;
}

/** Cancels an unpaid invoice. False when it is already paid or canceled. */
export async function cancelInvoice(orderId: string, adminId: string, note: string): Promise<boolean> {
  const { data, error } = await serviceSupabase().rpc("billing_cancel_invoice", {
    p_order: orderId,
    p_admin: adminId,
    p_note: note,
  });
  if (error) throw new Error(`cancel invoice failed: ${error.message}`);
  return data === true;
}

/**
 * The full amount went back by bank transfer. Same rule as a card refund (ADR 0003): unused credits
 * go away and only the codes made from this invoice stop. Safe to call again: a repeat finishes
 * codes an interrupted call left working. False when the invoice was never paid.
 */
export async function refundInvoice(orderId: string, adminId: string, note: string): Promise<boolean> {
  const db = serviceSupabase();
  const { data: refundedNow, error } = await db.rpc("billing_refund_invoice", { p_order: orderId, p_admin: adminId, p_note: note });
  if (error) throw new Error(`refund invoice failed: ${error.message}`);
  if (refundedNow !== true) {
    const { data, error: readError } = await db.from("orders").select("status").eq("id", orderId).eq("sku", INVOICE_SKU).maybeSingle<{ status: string }>();
    if (readError) throw new Error(`load invoice failed: ${readError.message}`);
    if (data?.status !== "refunded") return false;
  }
  const codeIds = await codeIdsPaidFrom({ order_id: orderId });
  for (let i = 0; i < codeIds.length; i += 10) {
    await Promise.all(codeIds.slice(i, i + 10).map((id) => stopCodeForPayment(id, "refunded")));
  }
  return true;
}

/** Where customers send the money. Kept in the environment: this repository is public. */
export const invoiceBankDetails = () => bankDetailLines(optionalEnv("INVOICE_BANK_DETAILS"));
