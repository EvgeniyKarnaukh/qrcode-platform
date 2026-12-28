import "server-only";
import { after, connection } from "next/server";
import type { Attribution } from "@/modules/marketing";
import type { PaidAmount } from "./checkout.ts";
import type Stripe from "stripe";
import { ensureAccountForEmail } from "@/modules/auth/server";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import { DEFAULT_LOCALE, href, type Locale } from "@/modules/i18n";
import {
  billedPlanChange,
  codesForInvoice,
  isOpenSubscriptionStatus,
  isSubscriptionPlan,
  isBillingPeriod,
  planFromLookupKey,
  SUBSCRIPTION_PRICES,
  type BillingPeriod,
  type InvoiceLine,
  type SubscriptionPlan,
} from "../domain/subscriptions.ts";
import { returningCustomerParams, sellerCheckoutParams } from "../domain/managed.ts";
import { APP_TAG } from "./app-tag.ts";
import { settleAfterDelivery } from "./settlement.ts";
import { isBadRequest, isManagedPayments, isMissing, stripe } from "./stripe.ts";

/**
 * Subscriptions Business and Agency on Stripe Billing.
 *
 * ADR 0003: nothing in this file stops, archives or pauses a code because a subscription
 * ended, failed or was cancelled. A subscription only switches tools on and off (see
 * modules/entitlements). The one exception is the same as for any purchase: a full refund
 * or a chargeback of an invoice stops the codes made from that invoice's included credits.
 */

export interface CustomerSubscription {
  id: string;
  userId: string | null;
  plan: SubscriptionPlan;
  period: BillingPeriod;
  status: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  currency: string | null;
  checkoutPaid?: PaidAmount;
  checkoutItem?: string;
}

interface SubscriptionRow {
  id: string;
  user_id: string | null;
  stripe_customer_id: string;
  plan: SubscriptionPlan;
  period: BillingPeriod;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  currency: string | null;
  created_at: string;
}

const ROW_COLUMNS = "id, user_id, stripe_customer_id, plan, period, status, current_period_start, current_period_end, cancel_at_period_end, currency, created_at";

const toCustomerSubscription = (r: SubscriptionRow): CustomerSubscription => ({
  id: r.id,
  userId: r.user_id,
  plan: r.plan,
  period: r.period,
  status: r.status,
  currentPeriodStart: r.current_period_start,
  currentPeriodEnd: r.current_period_end,
  cancelAtPeriodEnd: r.cancel_at_period_end,
  currency: r.currency,
});

async function subscriptionRowsFor(userId: string): Promise<SubscriptionRow[]> {
  const { data, error } = await serviceSupabase()
    .from("subscriptions")
    .select(ROW_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<SubscriptionRow[]>();
  if (error) throw new Error(`load subscriptions failed: ${error.message}`);
  return data ?? [];
}

/**
 * The subscription that matters for this user: the newest open one, else the newest of all.
 * Null if the user never subscribed.
 */
export async function currentSubscriptionFor(userId: string): Promise<CustomerSubscription | null> {
  const rows = await subscriptionRowsFor(userId);
  const row = rows.find((r) => isOpenSubscriptionStatus(r.status)) ?? rows[0];
  return row ? toCustomerSubscription(row) : null;
}

export type SubscriptionCheckoutResult = { kind: "checkout"; url: string } | { kind: "portal"; url: string };

/**
 * Starts a subscription. A guest may subscribe: the account is made from the email they
 * pay with, as for codes. Someone who already has an open subscription is sent to the
 * billing portal instead, where they change plan or period, so nobody pays twice.
 */
export async function startSubscriptionCheckout(input: {
  plan: SubscriptionPlan;
  period: BillingPeriod;
  siteOrigin: string;
  user: { id: string; email: string } | null;
  /** Email a signed-out visitor typed before checkout, if the form asks for one. */
  guestEmail?: string | null;
  /** Terms version and the moment the customer accepted them, stored on the session as proof. */
  consent: { termsVersion: string; acceptedAt: string };
  /** Answer to the review question (ADR 0017). Null or missing: it was not shown. */
  reviewAsk?: boolean | null;
  source?: Attribution | null;
  /**
   * Where Stripe sends the customer back: paths on siteOrigin without a language prefix,
   * like "/pricing/done". The prefix of `locale` is added here (server actions cannot read it).
   */
  successPath?: string;
  cancelPath?: string;
  /** Page language for the return pages. */
  locale?: Locale;
}): Promise<SubscriptionCheckoutResult> {
  const at = (path: string) => `${input.siteOrigin}${href(input.locale ?? DEFAULT_LOCALE, path)}`;
  // A guest who types the email of an account that already subscribes goes to the portal too.
  const accountId = input.user?.id ?? (input.guestEmail ? await accountIdByEmail(input.guestEmail) : null);
  const rows = accountId ? await subscriptionRowsFor(accountId) : [];
  const open = rows.find((r) => isOpenSubscriptionStatus(r.status));
  if (open && (await existingCustomer(open.stripe_customer_id))) {
    return { kind: "portal", url: await portalUrl(open.stripe_customer_id, at("/dashboard")) };
  }

  const { lookupKey } = SUBSCRIPTION_PRICES[input.plan][input.period];
  const prices = await stripe().prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price) throw new Error(`Stripe price ${lookupKey} not found`);

  const metadata = {
    app: APP_TAG,
    kind: "subscription",
    plan: input.plan,
    period: input.period,
    // The renewal reminder is written in the language the plan was bought in.
    locale: input.locale ?? DEFAULT_LOCALE,
    user_id: input.user?.id ?? "",
    terms_version: input.consent.termsVersion,
    terms_accepted_at: input.consent.acceptedAt,
    // The Terms checkbox also asks to start the plan at once (consumer withdrawal, Terms §5).
    immediate_start_consent_at: input.consent.acceptedAt,
    review_ask: input.reviewAsk == null ? "" : input.reviewAsk ? "yes" : "no",
  };
  // A returning customer keeps one Stripe customer, so the portal shows all their invoices.
  const knownCustomer = await existingCustomer(rows[0]?.stripe_customer_id);
  const managed = isManagedPayments();
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: price.id, quantity: 1 }],
    client_reference_id: input.user?.id || undefined,
    metadata,
    subscription_data: { metadata },
    ...(knownCustomer
      ? returningCustomerParams(managed, knownCustomer)
      : { customer_email: input.user?.email || input.guestEmail || undefined }),
    billing_address_collection: "auto",
    allow_promotion_codes: true,
    ...sellerCheckoutParams(
      managed,
      input.locale ?? DEFAULT_LOCALE,
      "Your plan starts now, as you asked. If you cancel within 14 days you pay only for what you used: days or codes, whichever is more. Cancel any time: every code you made keeps working; only the tools stop.",
    ),
    success_url: `${at(input.successPath ?? "/dashboard?subscription=started")}${
      (input.successPath ?? "?").includes("?") ? "&" : "?"
    }session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: at(input.cancelPath ?? "/pricing?canceled=1"),
  });
  if (input.source) recordSource(session.id, null, input.source);
  if (!session.url) throw new Error("Stripe returned no checkout url");
  return { kind: "checkout", url: session.url };
}

/** Stripe's billing portal for this user: change plan or period, update the card, see invoices, cancel. */
export async function openBillingPortal(userId: string, returnUrl: string): Promise<string | null> {
  const rows = await subscriptionRowsFor(userId);
  const customer = await existingCustomer(rows[0]?.stripe_customer_id);
  return customer ? portalUrl(customer, returnUrl) : null;
}

/** The customer's id, or null when Stripe erased it (a data deletion request made to Link). */
async function existingCustomer(customerId: string | undefined): Promise<string | null> {
  if (!customerId) return null;
  try {
    const customer = await stripe().customers.retrieve(customerId);
    return "deleted" in customer && customer.deleted ? null : customer.id;
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

async function portalUrl(customer: string, returnUrl: string): Promise<string> {
  const configuration = optionalEnv("STRIPE_PORTAL_CONFIGURATION_ID");
  const session = await stripe().billingPortal.sessions.create({
    customer,
    return_url: returnUrl,
    ...(configuration ? { configuration } : {}),
  });
  return session.url;
}

/**
 * Called by the success page and the webhook, in any order, any number of times.
 * Returns the subscription once Stripe has created it.
 */
export async function fulfillSubscriptionCheckout(sessionId: string): Promise<CustomerSubscription | null> {
  // Request-time only: Stripe and the subscription rows read the clock (L-14).
  await connection();
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe().checkout.sessions.retrieve(sessionId);
  } catch (error) {
    if (isBadRequest(error)) return null;
    throw error;
  }
  if (session.mode !== "subscription" || session.metadata?.app !== APP_TAG) return null;
  const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
  if (!subscriptionId) return null;
  const email = session.customer_details?.email ?? session.customer_email ?? null;
  const sub = await syncSubscription(subscriptionId, { email });
  if (!sub || session.payment_status === "unpaid") return sub;
  // This association is kept even without analytics consent, to allow a voluntary answer.
  recordSource(session.id, subscriptionId, null);
  const plan = session.metadata?.plan, period = session.metadata?.period;
  return { ...sub, checkoutPaid: { total: session.amount_total ?? null, currency: session.currency ?? null },
    checkoutItem: isSubscriptionPlan(plan) && isBillingPeriod(period) ? plan + "_" + period : undefined };
}

function recordSource(sessionId: string, subscriptionId: string | null, source: Attribution | null) {
  try {
    after(async () => {
      try {
        await serviceSupabase().rpc("billing_subscription_source", { p_session: sessionId, p_subscription: subscriptionId, p_source: source });
      } catch { /* Optional attribution never interrupts billing. */ }
    });
  } catch { /* The response must still reach checkout. */ }
}

/**
 * Copies one subscription from Stripe into our table. Always reads Stripe fresh, so
 * events arriving out of order cannot leave an old status behind. Ignores subscriptions
 * that are not ours (the Stripe account also serves the old site) and prices we do not sell.
 */
export async function syncSubscription(
  subscriptionId: string,
  hints: { email?: string | null } = {},
): Promise<CustomerSubscription | null> {
  let sub: Stripe.Subscription;
  try {
    sub = await stripe().subscriptions.retrieve(subscriptionId, { expand: ["items.data.price"] });
  } catch (error) {
    if (!isMissing(error)) throw error;
    await endErasedSubscription(subscriptionId);
    return null;
  }
  if (sub.metadata?.app !== APP_TAG) {
    if (sub.status === "canceled") await endErasedSubscription(subscriptionId);
    return null;
  }
  const item = sub.items.data[0];
  const price = item?.price;
  const which = planFromLookupKey(price?.lookup_key);
  if (!item || !which) {
    console.error(`[billing] subscription ${sub.id} has no known price`, price?.lookup_key);
    return null;
  }
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;

  const db = serviceSupabase();
  const existing = await db
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_subscription_id", sub.id)
    .maybeSingle<{ user_id: string | null }>();
  if (existing.error) throw new Error(`load subscription failed: ${existing.error.message}`);
  const userId =
    existing.data?.user_id ||
    sub.metadata?.user_id ||
    (await ownerByEmail(hints.email ?? (await customerEmail(customerId))));

  const toIso = (seconds: number | null | undefined) => (seconds ? new Date(seconds * 1000).toISOString() : null);
  const { data, error } = await db
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        stripe_subscription_id: sub.id,
        stripe_customer_id: customerId,
        plan: which.plan,
        period: which.period,
        status: sub.status,
        current_period_start: toIso(item.current_period_start),
        current_period_end: toIso(item.current_period_end),
        cancel_at_period_end: sub.cancel_at_period_end || sub.cancel_at !== null,
        canceled_at: toIso(sub.canceled_at),
        ended_at: toIso(sub.ended_at),
        currency: sub.currency,
        livemode: sub.livemode,
        review_ask: { yes: true, no: false }[sub.metadata?.review_ask ?? ""] ?? null,
      },
      { onConflict: "stripe_subscription_id" },
    )
    .select(ROW_COLUMNS)
    .single<SubscriptionRow>();
  if (error || !data) throw new Error(`save subscription failed: ${error?.message}`);
  return toCustomerSubscription(data);
}

/**
 * When a buyer asks Link to delete their data, Stripe cancels the plan and wipes the objects, our
 * tag included. Our row, if there is one, must still end, or the plan's tools would stay on for ever.
 * The account, its codes and its credits are not touched (ADR 0003).
 */
async function endErasedSubscription(subscriptionId: string): Promise<void> {
  const { error } = await serviceSupabase()
    .from("subscriptions")
    .update({ status: "canceled", ended_at: new Date().toISOString() })
    .eq("stripe_subscription_id", subscriptionId)
    .neq("status", "canceled");
  if (error) throw new Error(`end erased subscription failed: ${error.message}`);
}

async function accountIdByEmail(email: string): Promise<string | null> {
  const { data, error } = await serviceSupabase().rpc("billing_user_id_by_email", { p_email: email });
  if (error) throw new Error(`account lookup failed: ${error.message}`);
  return (data as string | null) ?? null;
}

async function customerEmail(customerId: string): Promise<string | null> {
  try {
    const customer = await stripe().customers.retrieve(customerId);
    return "deleted" in customer && customer.deleted ? null : (customer.email ?? null);
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

async function ownerByEmail(email: string | null): Promise<string | null> {
  return email ? ensureAccountForEmail(email) : null;
}

export type IncludedCodesResolver = (plan: SubscriptionPlan) => Promise<number>;

/**
 * invoice.paid: records the invoice and adds the plan's included codes as credits, once
 * per invoice. The number per month comes from entitlements (passed in, so billing does
 * not depend on it); it is fixed on the first run, so a Stripe retry never adds more.
 */
export async function recordPaidInvoice(invoiceId: string, includedCodesPerMonth: IncludedCodesResolver): Promise<number> {
  const invoice = await stripe().invoices.retrieve(invoiceId, { expand: ["payments"] });
  const details = invoice.parent?.subscription_details;
  const subscriptionId = typeof details?.subscription === "string" ? details.subscription : details?.subscription?.id;
  if (!subscriptionId || invoice.status !== "paid") return 0;

  const subscription = await syncSubscription(subscriptionId, { email: invoice.customer_email });
  if (!subscription) return 0;

  const db = serviceSupabase();
  const owner = await db
    .from("subscriptions")
    .select("id, user_id")
    .eq("id", subscription.id)
    .single<{ id: string; user_id: string | null }>();
  if (owner.error || !owner.data) throw new Error(`load subscription owner failed: ${owner.error?.message}`);
  if (!owner.data.user_id) throw new Error(`subscription ${subscriptionId} is paid but has no account`);

  const paymentIntent = invoice.payments?.data
    .filter((p) => p.status === "paid")
    .map((p) => p.payment)
    .find((p) => p.type === "payment_intent")?.payment_intent;
  const paymentIntentId = typeof paymentIntent === "string" ? paymentIntent : (paymentIntent?.id ?? null);

  // The plan and period this invoice charged. The subscription may have moved on since: a late
  // invoice of a Business month must not count as the Agency year that followed it.
  const billed = billedPlanChange(await invoiceLines(invoice), invoice.created) ?? {
    plan: subscription.plan,
    period: subscription.period,
    // No price of ours on it: the best that is left is the subscription as it is now.
    startedNewPeriod: Math.abs(Date.parse(subscription.currentPeriodStart ?? "") / 1000 - invoice.created) < 15 * 60,
  };
  const codes = codesForInvoice({
    billingReason: invoice.billing_reason,
    period: billed.period,
    codesPerMonth: await includedCodesPerMonth(billed.plan),
    amountPaid: invoice.amount_paid,
    startedNewPeriod: billed.startedNewPeriod,
  });

  const inserted = await db
    .from("subscription_invoices")
    .upsert(
      {
        subscription_id: owner.data.id,
        user_id: owner.data.user_id,
        stripe_invoice_id: invoice.id,
        stripe_payment_intent_id: paymentIntentId,
        plan: billed.plan,
        period: billed.period,
        amount_paid: invoice.amount_paid,
        currency: invoice.currency,
        codes_included: codes,
        livemode: invoice.livemode,
        paid_at: new Date((invoice.status_transitions?.paid_at ?? Math.floor(Date.now() / 1000)) * 1000).toISOString(),
      },
      { onConflict: "stripe_invoice_id", ignoreDuplicates: true },
    )
    .select("id");
  if (inserted.error) throw new Error(`save invoice failed: ${inserted.error.message}`);

  // Re-read: on a retry the upsert returns nothing, and the first run's number stands.
  const row = await db
    .from("subscription_invoices")
    .select("id, user_id, codes_included")
    .eq("stripe_invoice_id", invoice.id)
    .single<{ id: string; user_id: string | null; codes_included: number }>();
  if (row.error || !row.data) throw new Error(`load invoice failed: ${row.error?.message}`);
  if (row.data.codes_included > 0) await grantIncludedCodes(db, row.data);
  // Also for an invoice without codes: its row keeps the status of the payment.
  const state = await settleAfterDelivery(paymentIntentId);
  return state === "paid" ? row.data.codes_included : 0;
}

/** Once per invoice: the unique index credit_ledger_invoice_once refuses a second time. */
async function grantIncludedCodes(
  db: ReturnType<typeof serviceSupabase>,
  invoice: { id: string; user_id: string | null; codes_included: number },
): Promise<void> {
  const grant = await db.from("credit_ledger").insert({
    user_id: invoice.user_id,
    subscription_invoice_id: invoice.id,
    delta: invoice.codes_included,
    reason: "subscription_included",
  });
  if (grant.error && grant.error.code !== "23505") throw new Error(`grant included codes failed: ${grant.error.message}`);
}

/** The invoice's own lines, with the plan each one charged or credited. */
async function invoiceLines(invoice: Stripe.Invoice): Promise<InvoiceLine[]> {
  const plans = new Map<string, InvoiceLine["plan"]>();
  const lines: InvoiceLine[] = [];
  for (const line of invoice.lines?.data ?? []) {
    const price = line.pricing?.price_details?.price;
    const priceId = typeof price === "string" ? price : price?.id;
    if (!priceId) continue;
    if (!plans.has(priceId)) plans.set(priceId, await planOfPrice(priceId));
    lines.push({
      plan: plans.get(priceId) ?? null,
      amount: line.amount,
      proration: line.parent?.subscription_item_details?.proration ?? line.parent?.invoice_item_details?.proration ?? false,
      start: line.period.start,
    });
  }
  return lines;
}

async function planOfPrice(priceId: string): Promise<InvoiceLine["plan"]> {
  try {
    return planFromLookupKey((await stripe().prices.retrieve(priceId)).lookup_key);
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}
