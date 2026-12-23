import "server-only";
import { connection } from "next/server";
import type Stripe from "stripe";
import { ensureAccountForEmail } from "@/modules/auth/server";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import { DEFAULT_LOCALE, href, type Locale } from "@/modules/i18n";
import { restoreDisputedCode, stopCodeForPayment } from "@/modules/codes/server";
import {
  codesForInvoice,
  isOpenSubscriptionStatus,
  planFromLookupKey,
  SUBSCRIPTION_PRICES,
  type BillingPeriod,
  type SubscriptionPlan,
} from "../domain/subscriptions.ts";
import { returningCustomerParams, sellerCheckoutParams } from "../domain/managed.ts";
import { APP_TAG } from "./app-tag.ts";
import { isManagedPayments, isMissing, stripe } from "./stripe.ts";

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
      "Your plan starts now, as you asked. If you withdraw within 14 days you pay only for the days used. Cancel any time: every code you made keeps working; only the tools stop.",
    ),
    success_url: `${at(input.successPath ?? "/dashboard?subscription=started")}${
      (input.successPath ?? "?").includes("?") ? "&" : "?"
    }session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: at(input.cancelPath ?? "/pricing?canceled=1"),
  });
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
  } catch {
    return null;
  }
  if (session.mode !== "subscription" || session.metadata?.app !== APP_TAG) return null;
  const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
  if (!subscriptionId) return null;
  const email = session.customer_details?.email ?? session.customer_email ?? null;
  return syncSubscription(subscriptionId, { email });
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

  // A plan change that restarted the billing period (e.g. monthly → yearly) bills a new
  // period from now: the period starts within minutes of the invoice.
  const periodStart = subscription.currentPeriodStart ? Date.parse(subscription.currentPeriodStart) / 1000 : 0;
  const codes = codesForInvoice({
    billingReason: invoice.billing_reason,
    period: subscription.period,
    codesPerMonth: await includedCodesPerMonth(subscription.plan),
    amountPaid: invoice.amount_paid,
    startedNewPeriod: Math.abs(periodStart - invoice.created) < 15 * 60,
  });

  const inserted = await db
    .from("subscription_invoices")
    .upsert(
      {
        subscription_id: owner.data.id,
        user_id: owner.data.user_id,
        stripe_invoice_id: invoice.id,
        stripe_payment_intent_id: paymentIntentId,
        plan: subscription.plan,
        period: subscription.period,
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
  if (row.data.codes_included <= 0) return 0;

  const grant = await db.from("credit_ledger").insert({
    user_id: row.data.user_id,
    subscription_invoice_id: row.data.id,
    delta: row.data.codes_included,
    reason: "subscription_included",
  });
  if (grant.error && grant.error.code !== "23505") throw new Error(`grant included codes failed: ${grant.error.message}`);
  return row.data.codes_included;
}

/**
 * A full refund, a chargeback or a won chargeback of a subscription invoice. Returns false
 * if the payment is not a subscription invoice of ours. Unused included credits go away,
 * and only the codes made from that invoice's credits stop (same rule as packs, ADR 0003).
 */
export async function setInvoiceStatusByPaymentIntent(
  paymentIntentId: string,
  status: "refunded" | "disputed" | "paid",
): Promise<boolean> {
  const db = serviceSupabase();
  const { data, error } = await db
    .from("subscription_invoices")
    .update({ status })
    .eq("stripe_payment_intent_id", paymentIntentId)
    .select("id")
    .maybeSingle<{ id: string }>();
  if (error) throw new Error(`update invoice status failed: ${error.message}`);
  if (!data) return false;

  if (status === "paid") await restoreDisputedInvoiceCredits(data.id);
  else {
    const revoke = await db.rpc("billing_revoke_invoice_credits", {
      p_invoice: data.id,
      p_reason: status === "refunded" ? "subscription_refunded" : "subscription_disputed",
    });
    if (revoke.error) throw new Error(`revoke included codes failed: ${revoke.error.message}`);
  }

  const codes = await db
    .from("credit_ledger")
    .select("code_id")
    .eq("subscription_invoice_id", data.id)
    .eq("reason", "code_created")
    .returns<{ code_id: string | null }[]>();
  if (codes.error) throw new Error(`list invoice codes failed: ${codes.error.message}`);
  for (const { code_id } of codes.data ?? []) {
    if (!code_id) continue;
    if (status === "paid") await restoreDisputedCode(code_id);
    else await stopCodeForPayment(code_id, status);
  }
  return true;
}

async function restoreDisputedInvoiceCredits(invoiceRowId: string): Promise<void> {
  const db = serviceSupabase();
  const { data, error } = await db
    .from("credit_ledger")
    .select("user_id, delta")
    .eq("subscription_invoice_id", invoiceRowId)
    .in("reason", ["subscription_disputed", "dispute_won"])
    .returns<{ user_id: string | null; delta: number }[]>();
  if (error) throw new Error(`read dispute credits failed: ${error.message}`);
  const owed = -(data ?? []).reduce((sum, r) => sum + r.delta, 0);
  if (owed <= 0) return;
  const insert = await db
    .from("credit_ledger")
    .insert({ user_id: data?.[0]?.user_id ?? null, subscription_invoice_id: invoiceRowId, delta: owed, reason: "dispute_won" });
  if (insert.error) throw new Error(`restore included codes failed: ${insert.error.message}`);
}
