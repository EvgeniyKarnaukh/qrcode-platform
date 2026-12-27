import "server-only";
import { createHash } from "node:crypto";
import { alertOps, optionalEnv, serviceSupabase } from "@/modules/core/server";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/modules/i18n";
import {
  canStillCancel,
  lastCancelDay,
  quoteOf,
  refundOfPart,
  type CancelContract,
  type CancellationPart,
  type CancellationQuote,
  type Statement,
} from "../domain/cancellation.ts";
import { isPackSku, PACK_SKUS } from "../domain/catalog.ts";
import { isOpenSubscriptionStatus } from "../domain/subscriptions.ts";
import { sendCancellationEmail } from "./cancellation-email.ts";
import { isMissing, stripe } from "./stripe.ts";
import { currentSubscriptionFor, syncSubscription, type CustomerSubscription } from "./subscriptions.ts";

/**
 * Cancelling a contract on the site (ADR 0016). The statement is saved first, with its time, and
 * confirmed by email. Stripe comes after it: if Stripe is down, the statement still counts and the
 * daily job finishes the refund.
 *
 * ADR 0003: nothing here stops a code. Only unused credits are taken back.
 */

export type CancellationKind = "plan" | "pack" | "plan_end" | "request";

export interface Cancellation {
  id: string;
  kind: CancellationKind;
  status: "open" | "done" | "dismissed";
  userId: string | null;
  orderId: string | null;
  subscriptionId: string | null;
  name: string;
  email: string;
  locale: Locale;
  contract: CancelContract;
  receiptNumber: string | null;
  submittedAt: string;
  /** What the buyer gets back and why. Null unless money is returned (kinds plan and pack). */
  quote: CancellationQuote | null;
  /** Cents that Stripe has sent back so far. */
  refunded: number | null;
  endsAt: string | null;
  requestId: string | null;
  handledAt: string | null;
  note: string | null;
  emailSentAt: string | null;
}

interface Row {
  id: string;
  kind: CancellationKind;
  status: Cancellation["status"];
  user_id: string | null;
  order_id: string | null;
  subscription_id: string | null;
  name: string;
  email: string;
  locale: string;
  contract: CancelContract;
  receipt_number: string | null;
  submitted_at: string;
  parts: CancellationPart[];
  refunded: number | null;
  ends_at: string | null;
  request_id: string | null;
  handled_at: string | null;
  note: string | null;
  email_sent_at: string | null;
}

const COLUMNS =
  "id, kind, status, user_id, order_id, subscription_id, name, email, locale, contract, receipt_number, submitted_at, parts, " +
  "refunded, ends_at, request_id, handled_at, note, email_sent_at";

const fromRow = (r: Row): Cancellation => ({
  id: r.id,
  kind: r.kind,
  status: r.status,
  userId: r.user_id,
  orderId: r.order_id,
  subscriptionId: r.subscription_id,
  name: r.name,
  email: r.email,
  locale: isLocale(r.locale) ? r.locale : DEFAULT_LOCALE,
  contract: r.contract,
  receiptNumber: r.receipt_number,
  submittedAt: r.submitted_at,
  quote: r.kind === "plan" || r.kind === "pack" ? quoteOf(r.parts, new Date(r.submitted_at)) : null,
  refunded: r.refunded,
  endsAt: r.ends_at,
  requestId: r.request_id,
  handledAt: r.handled_at,
  note: r.note,
  emailSentAt: r.email_sent_at,
});

const isUuid = (value: string) => /^[0-9a-f-]{36}$/i.test(value);

/** One contract a buyer can cancel: a plan or a pack. */
export type ContractRef = { subscriptionId: string } | { orderId: string };

const refArgs = (ref: ContractRef) => ({
  p_order: "orderId" in ref ? ref.orderId : null,
  p_subscription: "subscriptionId" in ref ? ref.subscriptionId : null,
});

export interface CancelOffer {
  quote: CancellationQuote;
  /** The last day of the 14 days, in Ireland. YYYY-MM-DD. */
  lastDay: string;
}

/** What the buyer would get back at `at`, or null when the 14 days are over or nothing is left to return. */
async function offerFor(userId: string, ref: ContractRef, at: Date): Promise<CancelOffer | null> {
  const { data, error } = await serviceSupabase().rpc("billing_cancellation_parts", { p_user: userId, ...refArgs(ref) });
  if (error) throw new Error(`load cancellation parts failed: ${error.message}`);
  const parts = data as CancellationPart[] | null;
  if (!parts?.length || !canStillCancel(parts[0].paidAt, at)) return null;
  const quote = quoteOf(parts, at);
  return quote.refund > 0 ? { quote, lastDay: lastCancelDay(parts[0].paidAt) } : null;
}

async function findOne(filter: { column: "id" | "order_id" | "subscription_id"; value: string; kind?: CancellationKind }): Promise<Cancellation | null> {
  let query = serviceSupabase().from("cancellations").select(COLUMNS).eq(filter.column, filter.value);
  if (filter.kind) query = query.eq("kind", filter.kind).neq("status", "dismissed");
  const { data, error } = await query.order("submitted_at", { ascending: false }).limit(1).maybeSingle<Row>();
  if (error) throw new Error(`load cancellation failed: ${error.message}`);
  return data ? fromRow(data) : null;
}

export interface PlanView {
  subscription: CustomerSubscription;
  open: boolean;
  /** Cancelling now with money back, while the 14 days run. */
  offer: CancelOffer | null;
  /** The statement that ends the plan with its period, if it was made on our site. */
  ending: Cancellation | null;
}

/** The plan page of the account owner. Null if they never had a plan. */
export async function planFor(userId: string, now: Date = new Date()): Promise<PlanView | null> {
  const subscription = await currentSubscriptionFor(userId);
  if (!subscription) return null;
  const open = isOpenSubscriptionStatus(subscription.status);
  const [offer, ending] = await Promise.all([
    open ? offerFor(userId, { subscriptionId: subscription.id }, now) : null,
    subscription.cancelAtPeriodEnd ? findOne({ column: "subscription_id", value: subscription.id, kind: "plan_end" }) : null,
  ]);
  return { subscription, open, offer, ending };
}

/** Cancelling a pack: the offer while it is open, or the cancellation if it was already made. */
export async function packCancellationFor(
  orderId: string,
  userId: string,
  now: Date = new Date(),
): Promise<{ offer: CancelOffer | null; cancelled: Cancellation | null }> {
  const none = { offer: null, cancelled: null };
  if (!isUuid(orderId)) return none;
  const { data, error } = await serviceSupabase()
    .from("orders")
    .select("sku")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle<{ sku: string }>();
  if (error) throw new Error(`load order failed: ${error.message}`);
  if (!data || !isPackSku(data.sku)) return none;
  const cancelled = await findOne({ column: "order_id", value: orderId, kind: "pack" });
  return { offer: cancelled ? null : await offerFor(userId, { orderId }, now), cancelled };
}

/** A cancellation of this account, for its "Contract cancelled" page. */
export async function cancellationFor(id: string, userId: string): Promise<Cancellation | null> {
  const found = isUuid(id) ? await findOne({ column: "id", value: id }) : null;
  return found?.userId === userId ? found : null;
}

export type WithdrawResult =
  | { ok: true; id: string }
  /** `changed`: a code was made or a day passed since the page was opened, so the buyer must see the new amount. */
  | { ok: false; reason: "changed" | "not-possible" };

/** Cancels a plan or a pack within the 14 days and returns the money for what was not used. */
export async function withdraw(input: {
  userId: string;
  ref: ContractRef;
  contract: Exclude<CancelContract, "other">;
  statement: Statement;
  locale: Locale;
  /** The refund the person saw and confirmed, in cents. */
  expectedRefund: number;
  siteOrigin: string;
  /** Set when an admin acts on a request: the moment of the request counts, not the moment it is answered. */
  request?: { id: string; submittedAt: string; adminId: string };
}): Promise<WithdrawResult> {
  const at = input.request ? new Date(input.request.submittedAt) : new Date();
  const offer = await offerFor(input.userId, input.ref, at);
  if (!offer) {
    // Pressed twice: show the cancellation that was made the first time.
    const made = await ("orderId" in input.ref
      ? findOne({ column: "order_id", value: input.ref.orderId, kind: "pack" })
      : findOne({ column: "subscription_id", value: input.ref.subscriptionId, kind: "plan" }));
    return made?.userId === input.userId ? { ok: true, id: made.id } : { ok: false, reason: "not-possible" };
  }
  if (offer.quote.refund !== input.expectedRefund) return { ok: false, reason: "changed" };

  const { data, error } = await serviceSupabase().rpc("billing_start_withdrawal", {
    p_user: input.userId,
    ...refArgs(input.ref),
    p_name: input.statement.name,
    p_email: input.statement.email,
    p_locale: input.locale,
    p_contract: input.contract,
    p_submitted: at.toISOString(),
    p_request: input.request?.id ?? null,
    p_admin: input.request?.adminId ?? null,
  });
  if (error || !data) throw new Error(`start cancellation failed: ${error?.message}`);
  await finish(data as string, input.siteOrigin);
  return { ok: true, id: data as string };
}

/** Ends the plan with the period that is paid for. Returns null when there is no plan to end. */
export async function endPlan(input: {
  userId: string;
  statement: Statement;
  locale: Locale;
  siteOrigin: string;
  request?: { id: string; submittedAt: string; adminId: string };
}): Promise<string | null> {
  const subscription = await currentSubscriptionFor(input.userId);
  if (!subscription || !isOpenSubscriptionStatus(subscription.status)) return null;
  const earlier = await findOne({ column: "subscription_id", value: subscription.id, kind: "plan_end" });
  if (earlier && subscription.cancelAtPeriodEnd) return earlier.id;

  const { data, error } = await serviceSupabase()
    .from("cancellations")
    .insert({
      kind: "plan_end",
      user_id: input.userId,
      subscription_id: subscription.id,
      name: input.statement.name,
      email: input.statement.email,
      locale: input.locale,
      contract: subscription.plan,
      submitted_at: input.request?.submittedAt ?? new Date().toISOString(),
      ends_at: subscription.currentPeriodEnd,
      request_id: input.request?.id ?? null,
      handled_by: input.request?.adminId ?? null,
      handled_at: input.request ? new Date().toISOString() : null,
    })
    .select("id")
    .single<{ id: string }>();
  if (error || !data) throw new Error(`save cancellation failed: ${error?.message}`);
  await finish(data.id, input.siteOrigin);
  return data.id;
}

/** Takes back "end with the period": the plan renews again. */
export async function keepPlan(userId: string): Promise<boolean> {
  const subscription = await currentSubscriptionFor(userId);
  if (!subscription || !isOpenSubscriptionStatus(subscription.status)) return false;
  // First our row, so the daily job cannot end the plan again.
  const { error } = await serviceSupabase()
    .from("cancellations")
    .update({ status: "dismissed" })
    .eq("subscription_id", subscription.id)
    .eq("kind", "plan_end");
  if (error) throw new Error(`keep plan failed: ${error.message}`);
  const stripeId = await stripeSubscriptionId(subscription.id);
  const current = await stripe().subscriptions.retrieve(stripeId);
  // The billing portal may have set a date instead of the flag; Stripe accepts only one of them.
  if (current.cancel_at_period_end) await stripe().subscriptions.update(stripeId, { cancel_at_period_end: false });
  else if (current.cancel_at) await stripe().subscriptions.update(stripeId, { cancel_at: "" });
  await syncSubscription(stripeId);
  return true;
}

async function stripeSubscriptionId(id: string): Promise<string> {
  const { data, error } = await serviceSupabase()
    .from("subscriptions")
    .select("stripe_subscription_id")
    .eq("id", id)
    .single<{ stripe_subscription_id: string }>();
  if (error || !data) throw new Error(`load subscription failed: ${error?.message}`);
  return data.stripe_subscription_id;
}

/**
 * Sends the confirmation and carries the cancellation out at Stripe. Safe to repeat. When a part
 * fails, the daily job tries again, and the buyer's statement stands either way.
 */
async function finish(id: string, siteOrigin: string): Promise<{ ok: boolean; emailed: boolean }> {
  const { data: row, error } = await serviceSupabase().from("cancellations").select(COLUMNS).eq("id", id).single<Row>();
  if (error || !row) throw new Error(`load cancellation failed: ${error?.message}`);
  const save = async (values: Record<string, unknown>) => {
    const result = await serviceSupabase().from("cancellations").update(values).eq("id", id);
    if (result.error) throw new Error(`save cancellation failed: ${result.error.message}`);
  };
  let emailed = row.email_sent_at !== null;
  const results = await Promise.allSettled([
    (async () => {
      if (emailed) return;
      emailed = await sendCancellationEmail(fromRow(row), siteOrigin);
      if (emailed) await save({ email_sent_at: new Date().toISOString() });
    })(),
    (async () => {
      if (row.status !== "open" || row.kind === "request") return;
      const values = row.kind === "plan_end" ? await endAtStripe(row) : { refunded: await refundAtStripe(row) };
      await save({ ...values, status: "done" });
    })(),
  ]);
  const failed = results.flatMap((r) => (r.status === "rejected" ? [String(r.reason)] : []));
  if (failed.length) await alertOps("Cancellation is not finished", `Cancellation ${id}\n${failed.join("\n")}\nThe daily job tries again.`);
  return { ok: failed.length === 0, emailed };
}

async function endAtStripe(row: Row): Promise<{ ends_at: string | null }> {
  const stripeId = await stripeSubscriptionId(row.subscription_id!);
  const current = await stripe().subscriptions.retrieve(stripeId);
  if (current.status !== "canceled" && !current.cancel_at_period_end && !current.cancel_at) {
    await stripe().subscriptions.update(stripeId, { cancel_at_period_end: true });
  }
  const synced = await syncSubscription(stripeId);
  return { ends_at: synced?.currentPeriodEnd ?? row.ends_at };
}

/** Ends a plan at once, then returns the money. Returns the cents sent back. */
async function refundAtStripe(row: Row): Promise<number> {
  if (row.subscription_id) await cancelAtStripe(row.subscription_id, row.parts.length > 1);
  const at = new Date(row.submitted_at);
  let refunded = 0;
  for (const part of row.parts) {
    const amount = refundOfPart(part, row.parts, at);
    if (part.payment && amount > 0) refunded += await refundPayment(row.id, part, part.payment, amount);
  }
  return refunded;
}

async function cancelAtStripe(subscriptionId: string, planChanged: boolean): Promise<void> {
  const stripeId = await stripeSubscriptionId(subscriptionId);
  try {
    const current = await stripe().subscriptions.retrieve(stripeId);
    // Unused time comes back as a refund to the card, never as Stripe credit as well.
    if (current.status !== "canceled") await stripe().subscriptions.cancel(stripeId, { prorate: false, invoice_now: false });
    if (planChanged) {
      // Credit left over from a change to a cheaper plan is part of the payments we refund below.
      const customer = await stripe().customers.retrieve(typeof current.customer === "string" ? current.customer : current.customer.id);
      if (!("deleted" in customer && customer.deleted) && customer.balance < 0) await stripe().customers.update(customer.id, { balance: 0 });
    }
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
  await syncSubscription(stripeId);
}

async function refundPayment(cancellationId: string, part: CancellationPart, payment: string, amount: number): Promise<number> {
  const all = (await stripe().refunds.list({ payment_intent: payment, limit: 100 })).data;
  const refunds = all.filter((refund) => refund.status !== "failed" && refund.status !== "canceled");
  const ours = refunds.find((refund) => refund.metadata?.cancellation === cancellationId);
  if (ours) return ours.amount;
  // Money already returned another way counts. A cent stays while codes were made from this payment:
  // a refund in full would stop them (ADR 0003).
  const returned = refunds.reduce((sum, refund) => sum + refund.amount, 0);
  const rest = Math.min(amount, part.paid - returned - (part.used > 0 ? 1 : 0));
  if (rest <= 0) return 0;
  const refund = await stripe().refunds.create(
    { payment_intent: payment, amount: rest, reason: "requested_by_customer", metadata: { cancellation: cancellationId } },
    // A new key after a failed refund, or Stripe would answer with that failure again.
    { idempotencyKey: `cancel-${cancellationId}-${part.source}-${all.length - refunds.length}` },
  );
  return refund.amount;
}

// Requests sent without signing in.

const REQUESTS_PER_IP_PER_HOUR = 5;
const REQUESTS_PER_EMAIL_PER_DAY = 3;

/**
 * "Cancel a contract" without signing in. It only records the statement and its time and confirms
 * them by email: anyone can type anyone's address here, so an admin checks before money moves.
 */
export async function requestCancellation(input: {
  statement: Statement;
  contract: CancelContract;
  receiptNumber: string;
  locale: Locale;
  ip: string | null;
  siteOrigin: string;
}): Promise<{ ok: true; submittedAt: string; emailSent: boolean } | { ok: false; reason: "rate-limited" }> {
  const db = serviceSupabase();
  const ipHash = input.ip
    ? createHash("sha256").update(`${optionalEnv("REPORT_IP_SALT") ?? "lifetimeqrcode-cancellations"}:${input.ip}`).digest("hex").slice(0, 32)
    : null;
  const recent = async (column: "ip_hash" | "email", value: string, ms: number) => {
    const { count, error } = await db
      .from("cancellations")
      .select("id", { count: "exact", head: true })
      .eq("kind", "request")
      .eq(column, value)
      .gte("created_at", new Date(Date.now() - ms).toISOString());
    if (error) throw new Error(`count requests failed: ${error.message}`);
    return count ?? 0;
  };
  if (
    (ipHash && (await recent("ip_hash", ipHash, 3_600_000)) >= REQUESTS_PER_IP_PER_HOUR) ||
    (await recent("email", input.statement.email, 86_400_000)) >= REQUESTS_PER_EMAIL_PER_DAY
  ) {
    return { ok: false, reason: "rate-limited" };
  }
  const submittedAt = new Date().toISOString();
  const { data, error } = await db
    .from("cancellations")
    .insert({
      kind: "request",
      name: input.statement.name,
      email: input.statement.email,
      locale: input.locale,
      contract: input.contract,
      receipt_number: input.receiptNumber.trim().slice(0, 60) || null,
      submitted_at: submittedAt,
      ip_hash: ipHash,
    })
    .select("id")
    .single<{ id: string }>();
  if (error || !data) throw new Error(`save cancellation request failed: ${error?.message}`);
  const { emailed } = await finish(data.id, input.siteOrigin);
  await alertOps("New cancellation request", `Answer it: ${input.siteOrigin}/admin/cancellations?id=${data.id}`);
  return { ok: true, submittedAt, emailSent: emailed };
}

// Admin.

export async function listCancellations(input: { status?: Cancellation["status"] } = {}): Promise<Cancellation[]> {
  let query = serviceSupabase().from("cancellations").select(COLUMNS);
  if (input.status) query = query.eq("status", input.status);
  // Waiting ones: the oldest first, its 14 days to refund end first.
  const { data, error } = await query.order("submitted_at", { ascending: input.status === "open" }).limit(200).returns<Row[]>();
  if (error) throw new Error(`list cancellations failed: ${error.message}`);
  return (data ?? []).map(fromRow);
}

export const getCancellation = async (id: string) => (isUuid(id) ? findOne({ column: "id", value: id }) : null);

export async function countOpenCancellations(): Promise<number> {
  const { count, error } = await serviceSupabase().from("cancellations").select("id", { count: "exact", head: true }).eq("status", "open");
  if (error) throw new Error(`count cancellations failed: ${error.message}`);
  return count ?? 0;
}

export interface MatchingContract {
  ref: ContractRef;
  contract: Exclude<CancelContract, "other">;
  startedAt: string | null;
  /** Money back, judged at the moment of the request. */
  offer: CancelOffer | null;
  /** A plan that still renews can be ended with its period. */
  canEnd: boolean;
}

async function accountOf(email: string): Promise<string | null> {
  const { data, error } = await serviceSupabase().rpc("billing_user_id_by_email", { p_email: email });
  if (error) throw new Error(`account lookup failed: ${error.message}`);
  return (data as string | null) ?? null;
}

/** What the person who sent this request has with us, found by the email they typed. */
export async function contractsForRequest(request: Cancellation): Promise<MatchingContract[]> {
  const userId = await accountOf(request.email);
  if (!userId) return [];
  const at = new Date(request.submittedAt);
  const subscription = await currentSubscriptionFor(userId);
  const packs = await serviceSupabase()
    .from("orders")
    .select("id, paid_at")
    .eq("user_id", userId)
    .in("sku", PACK_SKUS)
    .eq("status", "paid")
    .gte("paid_at", new Date(at.getTime() - 25 * 86_400_000).toISOString())
    .order("paid_at", { ascending: false })
    .returns<{ id: string; paid_at: string }[]>();
  if (packs.error) throw new Error(`load packs failed: ${packs.error.message}`);
  const found: MatchingContract[] = [];
  if (subscription && isOpenSubscriptionStatus(subscription.status)) {
    const ref = { subscriptionId: subscription.id };
    found.push({
      ref,
      contract: subscription.plan,
      startedAt: subscription.currentPeriodStart,
      offer: await offerFor(userId, ref, at),
      canEnd: !subscription.cancelAtPeriodEnd,
    });
  }
  for (const pack of packs.data ?? []) {
    const { offer } = await packCancellationFor(pack.id, userId, at);
    if (offer) found.push({ ref: { orderId: pack.id }, contract: "pack", startedAt: pack.paid_at, offer, canEnd: false });
  }
  return found;
}

export type AnswerResult = "done" | "changed" | "not-possible";

/** The admin's answer to a request: money back, end with the period, or closed with a note. */
export async function answerRequest(input: {
  requestId: string;
  adminId: string;
  note: string | null;
  siteOrigin: string;
  answer: { do: "refund"; ref: ContractRef; expectedRefund: number } | { do: "end" } | { do: "close" };
}): Promise<AnswerResult> {
  const request = await getCancellation(input.requestId);
  if (!request || request.kind !== "request" || request.status !== "open") return "not-possible";
  const { answer } = input;
  if (answer.do !== "close") {
    const userId = await accountOf(request.email);
    if (!userId) return "not-possible";
    const common = {
      userId,
      statement: { name: request.name, email: request.email },
      locale: request.locale,
      siteOrigin: input.siteOrigin,
      request: { id: request.id, submittedAt: request.submittedAt, adminId: input.adminId },
    };
    if (answer.do === "end") {
      if (!(await endPlan(common))) return "not-possible";
    } else {
      // Only a contract of the account with this email, whatever the form sent.
      const wanted = JSON.stringify(answer.ref);
      const match = (await contractsForRequest(request)).find((c) => JSON.stringify(c.ref) === wanted);
      if (!match) return "not-possible";
      const result = await withdraw({ ...common, ref: match.ref, contract: match.contract, expectedRefund: answer.expectedRefund });
      if (!result.ok) return result.reason;
    }
  }
  const { error } = await serviceSupabase()
    .from("cancellations")
    .update({ status: answer.do === "close" ? "dismissed" : "done", handled_by: input.adminId, handled_at: new Date().toISOString(), note: input.note })
    .eq("id", request.id);
  if (error) throw new Error(`close request failed: ${error.message}`);
  return "done";
}

/** Daily: finishes what failed the first time, and reminds us of requests that wait. */
export async function runCancellationsJob(siteOrigin: string): Promise<{ ok: boolean; finished: number; waiting: number }> {
  const db = serviceSupabase();
  const settled = new Date(Date.now() - 10 * 60_000).toISOString(); // not one that is being handled right now
  const [open, unsent] = await Promise.all([
    db.from("cancellations").select("id, kind").eq("status", "open").lt("created_at", settled).limit(200).returns<{ id: string; kind: CancellationKind }[]>(),
    db.from("cancellations").select("id, kind").neq("status", "dismissed").is("email_sent_at", null).lt("created_at", settled).limit(200).returns<{ id: string; kind: CancellationKind }[]>(),
  ]);
  const error = open.error ?? unsent.error;
  if (error) throw new Error(`load open cancellations failed: ${error.message}`);
  const requests = (open.data ?? []).filter((row) => row.kind === "request").length;
  const ids = new Set([...(open.data ?? []).filter((row) => row.kind !== "request"), ...(unsent.data ?? [])].map((row) => row.id));
  let ok = true;
  let finished = 0;
  for (const id of ids) {
    if ((await finish(id, siteOrigin)).ok) finished++;
    else ok = false;
  }
  if (requests) await alertOps("Cancellation requests wait", `${requests} waiting. The law gives 14 days for the refund: ${siteOrigin}/admin/cancellations`);
  return { ok, finished, waiting: requests };
}

