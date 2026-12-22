import "server-only";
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

/** Hosted code types under the names of the generator's kinds. */
const HOSTED_KIND = { text: "text", wifi: "wifi", vcard: "contact", email: "email", phone: "phone", sms: "sms", whatsapp: "whatsapp", location: "location" } as const;
import { receiptFromOrder, SELLER, type Receipt, type ReceiptOrderRow } from "../domain/receipt.ts";

interface OrderRow extends ReceiptOrderRow {
  id: string;
  code_id: string | null;
  user_id: string | null;
  locale: string;
  purchase_email_sent_at: string | null;
}

const ORDER_COLUMNS =
  "id, code_id, user_id, locale, receipt_number, receipt_issued_at, paid_at, livemode, sku, quantity, status, email, currency, " +
  "amount_total, amount_subtotal, amount_discount, buyer_name, buyer_address, buyer_country, buyer_tax_id, buyer_reference, " +
  "purchase_email_sent_at";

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
    if (!order || !receipt) throw new Error(`order ${first.id} has no receipt`);
    const email = await buildPurchaseEmail(order, receipt, siteOrigin);
    const result = await sendEmail({
      ...email,
      to: receipt.buyer.email,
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

async function buildPurchaseEmail(order: OrderRow, receipt: Receipt, origin: string) {
  const locale = isLocale(order.locale) ? order.locale : DEFAULT_LOCALE;
  const common = {
    messages: await emailMessages.load(locale),
    locale: intlLocale(locale),
    siteUrl: origin,
    supportEmail: supportEmail(),
    seller: SELLER,
    receipt,
    receiptUrl: signInUrl(origin, receipt.buyer.email, `/dashboard/receipts/${order.id}`, order.locale),
  };

  if (isPackSku(order.sku) || order.sku === INVOICE_SKU) {
    const rendered = renderPurchaseEmail({
      ...common,
      kind: "pack",
      credits: isPackSku(order.sku) ? SKUS[order.sku].codes : order.quantity,
      actionUrl: signInUrl(origin, receipt.buyer.email, "/dashboard/bulk", order.locale),
    });
    return { ...rendered, attachments: [] };
  }

  const code = order.code_id ? await getCodeById(order.code_id) : null;
  if (!code) throw new Error(`order ${order.id} has no code`);
  const { link, qrText } = shortLinkPartsFor(origin, code.slug);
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
    code: { name: code.name, link, destination: code.contentType === "url" ? (code.destination ?? "") : (await generatorMessages.load(locale)).kinds[HOSTED_KIND[code.contentType]] },
    imageSrc: `cid:${file}`,
    actionUrl: signInUrl(origin, receipt.buyer.email, "/dashboard", order.locale),
  });
  return {
    ...rendered,
    attachments: [
      { filename: `${file}.png`, content: png, contentType: "image/png", contentId: file },
      { filename: `${file}.svg`, content: matrixToSvg(matrix), contentType: "image/svg+xml" },
    ],
  };
}

export interface ReceiptSummary {
  orderId: string;
  receipt: Receipt;
}

/** Receipts of one account, newest first. */
export async function listReceiptsForUser(userId: string): Promise<ReceiptSummary[]> {
  const { data, error } = await serviceSupabase()
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("user_id", userId)
    .not("receipt_number", "is", null)
    .order("paid_at", { ascending: false })
    .returns<OrderRow[]>();
  if (error) throw new Error(`list receipts failed: ${error.message}`);
  return (data ?? []).flatMap((row) => {
    const receipt = receiptFromOrder(row);
    return receipt ? [{ orderId: row.id, receipt }] : [];
  });
}

/** One receipt, only for the account that paid for it. Issues the number if it is missing. */
export async function getReceiptForUser(orderId: string, userId: string): Promise<Receipt | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const load = () =>
    serviceSupabase()
      .from("orders")
      .select(ORDER_COLUMNS)
      .eq("id", orderId)
      .eq("user_id", userId)
      .maybeSingle<OrderRow>();
  let { data } = await load();
  if (data?.paid_at && !data.receipt_number) {
    await issueReceipt(data.id);
    ({ data } = await load());
  }
  return data ? receiptFromOrder(data) : null;
}
