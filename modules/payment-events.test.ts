import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { creditsToRestore } from "./billing/domain/restoration.ts";
import { paymentStateOf } from "./billing/domain/payment-state.ts";
import { billedPlanChange, type InvoiceLine } from "./billing/domain/subscriptions.ts";
import { codeRow, FakeDb, stubImports, type Row } from "./testing.ts";

/** C-16 findings F01, F02, F03, F05, F06 and F10: Stripe events late, twice, reordered or failing. */

const db = new FakeDb({}, { credit_ledger: ["id"], subscriptions: ["stripe_subscription_id"] });
/** The same rule as billing_revoke_pack_credits and billing_revoke_invoice_credits in SQL. */
const revoke = (column: string) => (args: Row) => {
  const source = args.p_order ?? args.p_invoice;
  const left = ledger().filter((r) => r[column] === source).reduce((sum, r) => sum + Number(r.delta), 0);
  if (left > 0) ledger().push({ id: `revoke-${ledger().length}`, user_id: "buyer", [column]: source, delta: -left, reason: args.p_reason });
  return left;
};
db.rpcs = { billing_revoke_pack_credits: revoke("order_id"), billing_revoke_invoice_credits: revoke("subscription_invoice_id") };

const ledger = () => db.tables.credit_ledger;
const code = () => db.tables.codes[0];
const order = () => db.tables.orders[0];
const credits = () => ledger().reduce((sum, r) => sum + Number(r.delta), 0);

class Missing extends Error {}
class BadRequest extends Error {}
const PI = "pi_1";
/** The payment as Stripe has it. Events never carry it: handlers must ask. */
const payment = { refunded: false, disputes: [] as string[], erased: false };
let session: Row;
let invoice: Row;
let subscription: Row;
let sessionError: Error | null;
const emails: string[] = [];

const stripe = {
  paymentIntents: {
    retrieve: async () => {
      if (payment.erased) throw new Missing();
      return { latest_charge: { refunded: payment.refunded } };
    },
  },
  disputes: { list: async () => ({ data: payment.disputes.map((status) => ({ status })) }) },
  checkout: {
    sessions: {
      retrieve: async () => {
        if (sessionError) throw sessionError;
        return session;
      },
    },
  },
  invoices: { retrieve: async () => invoice },
  subscriptions: { retrieve: async () => subscription },
  prices: { retrieve: async (id: string) => ({ lookup_key: id.replace("price_", "ltqr_") + "_eur" }) },
};

stubImports({
  "@/modules/core/server": { serviceSupabase: () => db, alertOps: async () => {}, optionalEnv: () => undefined, requireEnv: () => "" },
  "@/modules/files/server": { storeDesign: async (style: unknown) => style },
  "@/modules/auth/server": { ensureAccountForEmail: async () => "buyer" },
  "next/server": { connection: async () => {}, after: (callback: () => Promise<void>) => { void callback(); } },
  "@/modules/redirect/server": {
    isEdgeConfigured: () => false,
    listEdgeRecords: async () => new Map(),
    stampEdgeHealth: async () => true,
    writeRedirectRecords: async () => ({ ok: true }),
  },
  "./receipts.ts": { sendPurchaseConfirmation: async (id: string) => void emails.push(id) },
  "./renewal.ts": { sendRenewalReminder: async () => {} },
  "./stripe.ts": {
    stripe: () => stripe,
    isLiveMode: () => false,
    isManagedPayments: () => false,
    isMissing: (e: unknown) => e instanceof Missing,
    isBadRequest: (e: unknown) => e instanceof BadRequest || e instanceof Missing,
  },
});
const { handleStripeEvent } = await import("./billing/server/webhook.ts");
const { fulfillCheckoutSession, checkoutResult } = await import("./billing/server/checkout.ts");
const { recordPaidInvoice } = await import("./billing/server/subscriptions.ts");
const { restoreDisputedCredits } = await import("./billing/server/credits.ts");
const { restoreDisputedCode } = await import("./codes/server/repository.ts");
const { APP_TAG } = await import("./billing/server/app-tag.ts");

const includedCodesPerMonth = async (plan: string) => (plan === "business" ? 2 : 10);
const send = (type: string, object: Row) =>
  handleStripeEvent({ type, data: { object } } as never, { siteOrigin: "https://example.com", includedCodesPerMonth });
const refunded = () => send("charge.refunded", { refunded: true, payment_intent: PI });
const dispute = (type: "created" | "closed", status: string) => send(`charge.dispute.${type}`, { payment_intent: PI, status });
const completed = () => send("checkout.session.completed", { id: "cs_1", mode: "payment" });

const DAY = 86_400;
const NOW = 1_797_000_000;

beforeEach(() => {
  db.tables = {
    codes: [codeRow({})],
    orders: [{ id: "order", code_id: "code", sku: "permanent_single", status: "paid", user_id: "buyer", stripe_checkout_session_id: "cs_1", stripe_payment_intent_id: PI }],
    credit_ledger: [],
    subscriptions: [],
    subscription_invoices: [],
  };
  db.before = () => {};
  Object.assign(payment, { refunded: false, disputes: [], erased: false });
  session = {
    id: "cs_1",
    metadata: { app: APP_TAG, code_id: "code", sku: "permanent_single", user_id: "buyer" },
    payment_status: "paid",
    customer_details: { email: "a@example.com" },
    payment_intent: PI,
    amount_total: 2900,
    currency: "eur",
    livemode: false,
  };
  sessionError = null;
  emails.length = 0;
});

const pack = () => {
  Object.assign(order(), { code_id: null, sku: "pack_10" });
  Object.assign(session.metadata as Row, { code_id: undefined, sku: "pack_10", order_id: "order" });
};
const purchase = { id: "purchase", user_id: "buyer", order_id: "order", delta: 10, reason: "pack_purchase" };
const unpaid = () => {
  Object.assign(order(), { status: "open", user_id: null, stripe_payment_intent_id: null });
  Object.assign(code(), { status: "pending_payment", owner_id: null, paid_at: null });
};

// F01

test("F01: a delayed dispute-created event cannot reverse a won dispute", async () => {
  payment.disputes = ["won"];
  await dispute("closed", "won");
  await dispute("created", "needs_response");
  assert.deepEqual([code().status, order().status], ["active", "paid"]);
});

test("F01: an open dispute stops the code, and winning it brings the code back", async () => {
  payment.disputes = ["needs_response"];
  await dispute("created", "needs_response");
  assert.deepEqual([code().status, order().status], ["disputed", "disputed"]);
  payment.disputes = ["won"];
  await dispute("closed", "won");
  assert.deepEqual([code().status, order().status], ["active", "paid"]);
});

test("F01: a dispute won while the created event is handled ends with a working code", async () => {
  payment.disputes = ["needs_response"];
  let wonMeanwhile = false;
  db.after = async ({ table, action }) => {
    if (wonMeanwhile || table !== "orders" || action !== "update") return;
    wonMeanwhile = true;
    payment.disputes = ["won"];
    // The other delivery runs from start to end here, before this one stops the code.
    await dispute("closed", "won");
  };
  await dispute("created", "needs_response");
  db.after = () => {};
  assert.deepEqual([code().status, order().status], ["active", "paid"]);
});

test("F01: a dispute won after a refund does not turn the code back on", async () => {
  Object.assign(payment, { refunded: true, disputes: ["won"] });
  await dispute("closed", "won");
  assert.deepEqual([code().status, order().status], ["refunded", "refunded"]);
});

test("F01: a payment Stripe has erased follows the event", async () => {
  payment.erased = true;
  await refunded();
  assert.equal(code().status, "refunded");
});

test("payment states: only a full refund and an open or lost dispute stop a purchase", () => {
  const state = (...disputes: string[]) => paymentStateOf({ refunded: false, disputes });
  assert.equal(state(), "paid");
  assert.equal(state("won", "warning_closed"), "paid");
  for (const status of ["needs_response", "under_review", "lost", "warning_needs_response", "prevented"]) {
    assert.equal(state("won", status), "disputed");
  }
  assert.equal(paymentStateOf({ refunded: true, disputes: ["lost"] }), "refunded");
});

// F02

test("F02: a failed order update fails the webhook, so Stripe retries", async () => {
  payment.refunded = true;
  db.before = ({ table }) => (table === "orders" ? { message: "database unavailable" } : undefined);
  await assert.rejects(refunded(), /database unavailable/);
});

test("F02: a failed restore of a won dispute fails, and the retry finishes it", async () => {
  Object.assign(code(), { status: "disputed" });
  payment.disputes = ["won"];
  db.before = ({ table }) => (table === "codes" ? { message: "temporary database error" } : undefined);
  await assert.rejects(restoreDisputedCode("code"), /temporary database error/);
  await assert.rejects(dispute("closed", "won"), /temporary database error/);
  db.before = () => {};
  await dispute("closed", "won");
  assert.equal(code().status, "active");
});

test("F02: a Stripe outage fails the webhook of a purchase, and the page says it is processing", async () => {
  unpaid();
  sessionError = new Error("connection reset");
  await assert.rejects(completed(), /connection reset/);
  assert.deepEqual(await checkoutResult("cs_1"), { state: "processing" });
  sessionError = new BadRequest();
  assert.deepEqual(await checkoutResult("cs_made_up"), { state: "not-found" });
});

// F03

test("F03: a refund that came before the paid event leaves no working code", async () => {
  unpaid();
  payment.refunded = true;
  await refunded(); // no order knows this payment yet
  await completed();
  assert.deepEqual([code().status, order().status], ["refunded", "refunded"]);
  assert.deepEqual(emails, []);
});

test("F03: a refund that came before the paid event leaves no credits", async () => {
  unpaid();
  pack();
  payment.refunded = true;
  await refunded();
  await completed();
  assert.equal(credits(), 0);
  assert.equal(order().status, "refunded");
});

test("F03: a refund between the order update and the delivery leaves no working code", async () => {
  unpaid();
  db.after = async ({ table, action }) => {
    if (table !== "orders" || action !== "update" || payment.refunded) return;
    payment.refunded = true;
    await refunded();
  };
  await completed();
  db.after = () => {};
  assert.equal(code().status, "refunded");
});

test("F03: a normal purchase is delivered once and confirmed by email", async () => {
  unpaid();
  await completed();
  assert.deepEqual([code().status, code().owner_id, order().status], ["active", "buyer", "paid"]);
  assert.deepEqual(emails, ["cs_1"]);
});

// F05

test("F05: racing won-dispute deliveries give 10 pack credits back once", async () => {
  ledger().push(purchase, { id: "taken", user_id: "buyer", order_id: "order", delta: -10, reason: "pack_disputed" });
  await Promise.all([restoreDisputedCredits({ order_id: "order" }), restoreDisputedCredits({ order_id: "order" })]);
  await restoreDisputedCredits({ order_id: "order" });
  assert.equal(credits(), 10);
});

test("F05: the same for the included codes of a subscription invoice", async () => {
  db.tables.subscription_invoices.push({ id: "row", stripe_payment_intent_id: PI, status: "disputed" });
  ledger().push(
    { id: "included", user_id: "buyer", subscription_invoice_id: "row", delta: 24, reason: "subscription_included" },
    { id: "taken", user_id: "buyer", subscription_invoice_id: "row", delta: -24, reason: "subscription_disputed" },
  );
  payment.disputes = ["won"];
  await Promise.all([dispute("closed", "won"), dispute("closed", "won")]);
  assert.equal(credits(), 24);
});

test("F05: a second dispute of the same pack is given back too", async () => {
  pack();
  ledger().push(purchase);
  for (let i = 0; i < 2; i++) {
    payment.disputes = [...Array(i).fill("won"), "needs_response"];
    await dispute("created", "needs_response");
    assert.equal(credits(), 0);
    payment.disputes = Array(i + 1).fill("won");
    await dispute("closed", "won");
    assert.equal(credits(), 10);
  }
});

test("F05: credits an older version already gave back are not given twice", () => {
  const taken = (id: string) => ({ id, delta: -5, reason: "pack_disputed" });
  assert.deepEqual(creditsToRestore([taken("a"), { id: "old", delta: 5, reason: "dispute_won" }]), []);
  assert.deepEqual(creditsToRestore([taken("a"), { id: "old", delta: 5, reason: "dispute_won" }, taken("b")]), [{ takenBy: "b", delta: 5 }]);
});

// F06

const line = (price: string, start: number, amount: number, proration = false) => ({
  amount,
  parent: { subscription_item_details: { proration } },
  period: { start, end: start + 30 * DAY },
  pricing: { price_details: { price } },
});
/** The subscription is Agency yearly by the time the invoice event arrives. */
function lateInvoice(values: Row) {
  invoice = {
    id: "in_1",
    status: "paid",
    parent: { subscription_details: { subscription: "sub_1" } },
    billing_reason: "subscription_cycle",
    amount_paid: 2900,
    currency: "eur",
    created: NOW,
    livemode: false,
    payments: { data: [{ status: "paid", payment: { type: "payment_intent", payment_intent: PI } }] },
    ...values,
  };
  subscription = {
    id: "sub_1",
    metadata: { app: APP_TAG, user_id: "buyer" },
    customer: "cus_1",
    status: "active",
    currency: "eur",
    items: { data: [{ price: { lookup_key: "ltqr_agency_yearly_eur" }, current_period_start: NOW + 9 * DAY, current_period_end: NOW + 374 * DAY }] },
    cancel_at: null,
  };
}

test("F06: a late Business monthly invoice adds 2 codes, not the 120 of the current Agency year", async () => {
  lateInvoice({ lines: { data: [line("price_business_monthly", NOW, 2900)] } });
  assert.equal(await recordPaidInvoice("in_1", includedCodesPerMonth), 2);
  assert.equal(credits(), 2);
  const [row] = db.tables.subscription_invoices;
  assert.deepEqual([row.plan, row.period, row.codes_included], ["business", "monthly", 2]);
});

test("F06: a late invoice for a change to yearly still adds the year", async () => {
  lateInvoice({
    billing_reason: "subscription_update",
    amount_paid: 26_100,
    lines: { data: [line("price_business_monthly", NOW, -2900, true), line("price_business_yearly", NOW, 29_000, true)] },
  });
  assert.equal(await recordPaidInvoice("in_1", includedCodesPerMonth), 24);
});

test("F03: a subscription invoice refunded before it was recorded leaves no codes", async () => {
  lateInvoice({ lines: { data: [line("price_business_monthly", NOW, 2900)] } });
  payment.refunded = true;
  assert.equal(await recordPaidInvoice("in_1", includedCodesPerMonth), 0);
  assert.equal(credits(), 0);
  assert.equal(db.tables.subscription_invoices[0].status, "refunded");
});

test("F06: what an invoice charged is read from its lines", () => {
  const of = (plan: "business" | "agency", period: "monthly" | "yearly", amount: number, proration = false, start = NOW): InvoiceLine => ({
    plan: { plan, period },
    amount,
    proration,
    start,
  });
  const read = (...lines: InvoiceLine[]) => billedPlanChange(lines, NOW);
  // As Stripe's sandbox sends it: a change within the month has two prorations and starts no new period.
  assert.deepEqual(read(of("business", "monthly", -2900, true), of("agency", "monthly", 9900, true)), { plan: "agency", period: "monthly", startedNewPeriod: false });
  assert.deepEqual(read(of("agency", "monthly", -9900, true), of("agency", "yearly", 99_000, true)), { plan: "agency", period: "yearly", startedNewPeriod: true });
  assert.deepEqual(read(of("business", "yearly", 29_000)), { plan: "business", period: "yearly", startedNewPeriod: true });
  // A renewal with leftovers of an earlier change: the renewed plan counts.
  assert.equal(read(of("agency", "monthly", 9900), of("business", "monthly", 500, true))?.plan, "agency");
  assert.equal(read({ plan: null, amount: 100, proration: false, start: NOW }), null);
});

// F10

test("F10: the old success link does not show the code to its previous owner", async () => {
  Object.assign(code(), { owner_id: "recipient", destination: "https://example.com/new-private-target" });
  for (const status of ["active", "archived", "blocked"]) {
    code().status = status;
    assert.deepEqual(await fulfillCheckoutSession("cs_1"), { state: "unavailable" });
  }
  assert.equal(code().owner_id, "recipient");
});

test("F10: the buyer who still owns the code sees it", async () => {
  const result = await fulfillCheckoutSession("cs_1");
  assert.equal(result.state === "paid" && result.code.destination, "https://example.com/");
});

test("F10: an old link does not make a new account for a buyer who deleted theirs", async () => {
  Object.assign(order(), { user_id: null });
  Object.assign(code(), { owner_id: null });
  assert.deepEqual(await fulfillCheckoutSession("cs_1"), { state: "unavailable" });
  assert.equal(code().status, "active");
});
