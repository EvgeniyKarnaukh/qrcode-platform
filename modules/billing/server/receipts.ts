import "server-only";
import { getPage } from "@/modules/pages/server";
import editorMessages from "@/messages/page-editor";
import emailMessages from "@/messages/emails";
import generatorMessages from "@/messages/generator";
import { rememberPurchaseLanguage } from "@/modules/auth/server";
import { getCodeById, shortLinkPartsFor } from "@/modules/codes/server";
import { serviceSupabase, supportEmail } from "@/modules/core/server";
import { DEFAULT_LOCALE, href, intlLocale, isLocale } from "@/modules/i18n";
import { renderPurchaseEmail } from "@/modules/notifications";
import { encodeMonochromePng, sendEmail } from "@/modules/notifications/server";
import { createMatrix, matrixToSvg, QUIET_ZONE } from "@/modules/qr-render";
import { isPackSku, SKUS } from "../domain/catalog.ts";
import { INVOICE_SKU } from "../domain/invoice.ts";
import { invoiceSeller, type OrderSeller } from "../domain/managed.ts";
import { receiptFromOrder, SELLER, type Receipt, type ReceiptOrderRow } from "../domain/receipt.ts";
import type { BillingPeriod, SubscriptionPlan } from "../domain/subscriptions.ts";
import { isMissing, stripe } from "./stripe.ts";

/** Hosted code types under the names of the generator's kinds. */
import pageMessages from "@/messages/page";
const HOSTED_KIND = { text: "text", wifi: "wifi", vcard: "contact", email: "email", phone: "phone", sms: "sms", whatsapp: "whatsapp", location: "location" } as const;

interface OrderRow extends ReceiptOrderRow {
  id: string;
  code_id: string | null;
  user_id: string | null;
  locale: string;
  purchase_email_sent_at: string | null;
  seller: OrderSeller;
  stripe_invoice_id: string | null;
}

const ORDER_COLUMNS =
  "id, code_id, user_id, locale, receipt_number, receipt_issued_at, paid_at, livemode, sku, quantity, status, email, currency, " +
  "amount_total, amount_subtotal, amount_discount, buyer_name, buyer_address, buyer_country, buyer_tax_id, buyer_reference, " +
  "purchase_email_sent_at, seller, stripe_invoice_id";

type OrderKey = { column: "id" | "stripe_checkout_session_id"; value: string };

async function loadOrder(key: OrderKey): Promise<OrderRow | null> {
  // While a page renders, React answers a repeated GET with the first response. This row is read
  // again right after its receipt number is written, and a signal is the documented way to opt out.
  const { data, error } = await serviceSupabase()
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq(key.column, key.value)
    .abortSignal(new AbortController().signal)
    .maybeSingle<OrderRow>();
  if (error) throw new Error(`load order failed: ${error.message}`);
  return data;
}

/** Gives a paid order its receipt number, once. Returns the number. */
export async function issueReceipt(orderId: string): Promise<string | null> {
  const { data, error } = await serviceSupabase().rpc("billing_issue_receipt", { p_order: orderId });
  if (error) throw new Error(`issue receipt failed: ${error.message}`);
  return (data as string | null) ?? null;
}

/** Sign-in link that lands on `next`, both in the language the buyer used at checkout. */
const signInUrl = (origin: string, email: string, next: string, lang: string) => {
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  return `${origin}${href(locale, "/login")}?email=${encodeURIComponent(email)}&next=${encodeURIComponent(href(locale, next))}`;
};

export type PurchaseEmailResult = "sent" | "already-sent" | "not-paid" | "busy" | "skipped";

/**
 * Sends the purchase confirmation with the receipt, exactly once per order.
 * Called by the Stripe webhook and, as a fallback, after the success page renders;
 * whichever comes first sends it. A failed send throws, so the webhook is retried.
 */
export const sendPurchaseConfirmation = (sessionId: string, siteOrigin: string) =>
  sendConfirmation({ column: "stripe_checkout_session_id", value: sessionId }, siteOrigin);

/** The same email for an order without a Stripe session: an invoice paid by bank transfer. */
export const sendOrderConfirmation = (orderId: string, siteOrigin: string) =>
  sendConfirmation({ column: "id", value: orderId }, siteOrigin);

async function sendConfirmation(key: OrderKey, siteOrigin: string): Promise<PurchaseEmailResult> {
  const first = await loadOrder(key);
  if (!first?.paid_at || !first.email) return "not-paid";
  if (first.purchase_email_sent_at) return "already-sent";

  await issueReceipt(first.id);
  // Later emails (sign-in, weekly report, renewal) follow the language of the purchase.
  if (first.user_id && isLocale(first.locale)) {
    await rememberPurchaseLanguage(first.user_id, first.locale).catch((error) => console.error("[email] language not saved", error));
  }
  const db = serviceSupabase();
  const claim = await db.rpc("billing_claim_purchase_email", { p_order: first.id });
  if (claim.error) throw new Error(`claim purchase email failed: ${claim.error.message}`);
  if (claim.data !== true) return "busy";

  try {
    const order = await loadOrder(key);
    const receipt = order ? receiptFromOrder(order) : null;
    if (!order?.email || (!receipt && order.seller !== "link")) throw new Error(`order ${first.id} has no receipt`);
    const email = await buildPurchaseEmail(order, order.email, receipt, siteOrigin);
    const result = await sendEmail({
      ...email,
      to: order.email,
      replyTo: supportEmail(),
      idempotencyKey: `purchase-${order.id}`,
      tags: { type: "purchase", sku: order.sku },
    });
    if (result.state === "skipped") {
      await db.from("orders").update({ purchase_email_claimed_at: null }).eq("id", order.id);
      return "skipped";
    }
    await db.from("orders").update({ purchase_email_sent_at: new Date().toISOString() }).eq("id", order.id);
    return "sent";
  } catch (error) {
    // Let the next webhook retry claim it right away.
    await db.from("orders").update({ purchase_email_claimed_at: null }).eq("id", first.id);
    throw error;
  }
}

async function buildPurchaseEmail(order: OrderRow, buyerEmail: string, receipt: Receipt | null, origin: string) {
  const locale = isLocale(order.locale) ? order.locale : DEFAULT_LOCALE;
  const common = {
    messages: await emailMessages.load(locale),
    locale: intlLocale(locale),
    siteUrl: origin,
    supportEmail: supportEmail(),
    seller: SELLER,
    buyerEmail,
    livemode: order.livemode,
    /** Null when Link sold it: the email then says that the receipt comes from Link. */
    receipt,
    // The buyer asked for immediate delivery on our page; a bank transfer order has no such step.
    withConsentNote: order.sku !== INVOICE_SKU,
    receiptUrl: signInUrl(origin, buyerEmail, `/dashboard/receipts/${order.id}`, order.locale),
  };

  if (isPackSku(order.sku) || order.sku === INVOICE_SKU) {
    const rendered = renderPurchaseEmail({
      ...common,
      kind: "pack",
      credits: isPackSku(order.sku) ? SKUS[order.sku].codes : order.quantity,
      actionUrl: signInUrl(origin, buyerEmail, "/dashboard/bulk", order.locale),
    });
    return { ...rendered, attachments: [] };
  }

  const code = order.code_id ? await getCodeById(order.code_id) : null;
  if (!code) throw new Error(`order ${order.id} has no code`);
  const { link, qrText } = shortLinkPartsFor(origin, code);
  const matrix = createMatrix(qrText, "Q");
  // Quiet zone included; whole pixels per module keep edges sharp (~1200 px, fine for A4 print).
  const side = matrix.size + QUIET_ZONE * 2;
  const pixels = Array.from({ length: side }, (_, y) =>
    Array.from({ length: side }, (_, x) => Boolean(matrix.modules[y - QUIET_ZONE]?.[x - QUIET_ZONE])),
  );
  const png = encodeMonochromePng(pixels, Math.max(8, Math.floor(1200 / side)));
  const file = `qr-${code.slug}`;
  const rendered = renderPurchaseEmail({
    ...common,
    kind: "code",
    // A hosted-page code (ADR 0012) stores Wi-Fi passwords, vCards…: name its kind instead.
    code: { name: code.contentType === "page" ? (await getPage(code.id,code.name??code.slug)).name : code.name, link, destination: code.contentType === "url" ? (code.destination ?? "") : code.contentType === "page" ? (await pageMessages.load(locale)).kind : (await generatorMessages.load(locale)).kinds[HOSTED_KIND[code.contentType]] },
    imageSrc: `cid:${file}`,
    actionUrl: signInUrl(origin, buyerEmail, code.contentType==="page"?`/dashboard/codes/${code.id}/page`:"/dashboard", order.locale),
    ...(code.contentType==="page"?{actionLabel:(await editorMessages.load(locale)).fillIn}:{}),
  });
  return {
    ...rendered,
    attachments: [
      { filename: `${file}.png`, content: png, contentType: "image/png", contentId: file },
      { filename: `${file}.svg`, content: matrixToSvg(matrix), contentType: "image/svg+xml" },
    ],
  };
}

/** A purchase sold by Link. Its receipt and invoice are Link's documents, not ours. */
export interface LinkPurchase {
  orderId: string;
  codes: number;
  total: number;
  currency: string;
  paidAt: string;
  status: Receipt["status"];
}

/** One payment for a plan: the first one, a renewal or a change of plan. The invoice is made by Stripe. */
export interface PlanPayment {
  id: string;
  plan: SubscriptionPlan;
  period: BillingPeriod;
  total: number;
  currency: string;
  paidAt: string;
  status: Receipt["status"];
}

export type ReceiptSummary = { orderId: string } & ({ receipt: Receipt } | { link: LinkPurchase } | { plan: PlanPayment });

function linkPurchase(row: OrderRow): LinkPurchase | null {
  if (row.seller !== "link" || !row.paid_at || row.amount_total === null) return null;
  return {
    orderId: row.id,
    codes: row.quantity,
    total: row.amount_total,
    currency: row.currency ?? "eur",
    paidAt: row.paid_at,
    status: row.status === "refunded" || row.status === "disputed" ? row.status : "paid",
  };
}

interface PlanInvoiceRow {
  id: string;
  stripe_invoice_id: string;
  plan: SubscriptionPlan;
  period: BillingPeriod;
  status: Receipt["status"];
  amount_paid: number;
  currency: string | null;
  paid_at: string;
}

/** Plan invoices that took money. One of €0 (a full coupon, a credit after a change of plan) is not a purchase. */
const planInvoices = (userId: string) =>
  serviceSupabase()
    .from("subscription_invoices")
    .select("id, stripe_invoice_id, plan, period, status, amount_paid, currency, paid_at")
    .eq("user_id", userId)
    .gt("amount_paid", 0);

const planPayment = (row: PlanInvoiceRow): PlanPayment => ({
  id: row.id,
  plan: row.plan,
  period: row.period,
  total: row.amount_paid,
  currency: row.currency ?? "eur",
  paidAt: row.paid_at,
  status: row.status,
});

/** Receipts of one account, newest first: codes and packs, purchases sold by Link, and every plan payment. */
export async function listReceiptsForUser(userId: string): Promise<ReceiptSummary[]> {
  const [orders, plans] = await Promise.all([listOrderReceipts(userId), listPlanPayments(userId)]);
  const paidAt = (entry: ReceiptSummary) =>
    Date.parse("plan" in entry ? entry.plan.paidAt : "link" in entry ? entry.link.paidAt : entry.receipt.paidAt);
  return [...orders, ...plans].sort((a, b) => paidAt(b) - paidAt(a));
}

async function listPlanPayments(userId: string): Promise<ReceiptSummary[]> {
  const { data, error } = await planInvoices(userId).order("paid_at", { ascending: false }).returns<PlanInvoiceRow[]>();
  if (error) throw new Error(`list plan payments failed: ${error.message}`);
  return (data ?? []).map((row) => ({ orderId: row.id, plan: planPayment(row) }));
}

async function listOrderReceipts(userId: string): Promise<ReceiptSummary[]> {
  const { data, error } = await serviceSupabase()
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("user_id", userId)
    .or("receipt_number.not.is.null,seller.eq.link")
    .not("paid_at", "is", null)
    .order("paid_at", { ascending: false })
    .returns<OrderRow[]>();
  if (error) throw new Error(`list receipts failed: ${error.message}`);
  return (data ?? []).flatMap((row): ReceiptSummary[] => {
    const link = linkPurchase(row);
    if (link) return [{ orderId: row.id, link }];
    const receipt = receiptFromOrder(row);
    return receipt ? [{ orderId: row.id, receipt }] : [];
  });
}

export type ReceiptForUser =
  | { receipt: Receipt }
  | { link: LinkPurchase; invoiceUrl: string | null }
  /** `seller` is null when Stripe did not give the invoice, so we do not know who sold it. */
  | { plan: PlanPayment; invoiceUrl: string | null; seller: OrderSeller | null };

/** One receipt, only for the account that paid for it. Issues our number if it is missing. */
export async function getReceiptForUser(orderId: string, userId: string): Promise<ReceiptForUser | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const load = () =>
    serviceSupabase()
      .from("orders")
      .select(ORDER_COLUMNS)
      .eq("id", orderId)
      .eq("user_id", userId)
      // Read again below in the same render: see loadOrder.
      .abortSignal(new AbortController().signal)
      .maybeSingle<OrderRow>();
  let { data } = await load();
  if (!data) return getPlanReceipt(orderId, userId);
  const link = linkPurchase(data);
  if (link) return { link, invoiceUrl: (await stripeInvoice(data.stripe_invoice_id))?.hosted_invoice_url ?? null };
  if (data.paid_at && !data.receipt_number) {
    await issueReceipt(data.id);
    ({ data } = await load());
  }
  const receipt = data ? receiptFromOrder(data) : null;
  return receipt ? { receipt } : null;
}

async function getPlanReceipt(id: string, userId: string): Promise<ReceiptForUser | null> {
  const { data, error } = await planInvoices(userId).eq("id", id).maybeSingle<PlanInvoiceRow>();
  if (error) throw new Error(`load plan payment failed: ${error.message}`);
  if (!data) return null;
  const invoice = await stripeInvoice(data.stripe_invoice_id);
  return { plan: planPayment(data), invoiceUrl: invoice?.hosted_invoice_url ?? null, seller: invoice && invoiceSeller(invoice) };
}

/**
 * Stripe's invoice, with its page (view and PDF). Asked fresh each time, because these links expire.
 * Null if Stripe has erased it or does not answer.
 */
async function stripeInvoice(invoiceId: string | null) {
  if (!invoiceId) return null;
  try {
    return await stripe().invoices.retrieve(invoiceId);
  } catch (error) {
    if (!isMissing(error)) console.error("[billing] invoice lookup failed", error);
    return null;
  }
}
