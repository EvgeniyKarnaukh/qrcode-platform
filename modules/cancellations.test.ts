import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { FakeDb, stubImports, type Row } from "./testing.ts";

/** Cancelling a contract when Stripe or email fails, is slow or is asked twice. The SQL part runs in e2e. */

const db = new FakeDb({});
class Missing extends Error {}
const refunds: Row[] = [];
let subscription: Row;
let customer: Row;
let stripeDown: boolean;
let emailDown: boolean;
const emails: string[] = [];
const alerts: string[] = [];
const up = () => { if (stripeDown) throw new Error("stripe is down"); };

stubImports({
  "@/modules/core/server": { serviceSupabase: () => db, alertOps: async (subject: string) => void alerts.push(subject), optionalEnv: () => undefined, requireEnv: () => "" },
  "./cancellation-email.ts": {
    sendCancellationEmail: async (c: { id: string }) => { if (emailDown) throw new Error("no email"); emails.push(c.id); return true; },
  },
  "./subscriptions.ts": { currentSubscriptionFor: async () => null, syncSubscription: async () => null },
  "./stripe.ts": {
    isLiveMode: () => false,
    isMissing: (e: unknown) => e instanceof Missing,
    stripe: () => ({
      subscriptions: {
        retrieve: async () => { up(); return subscription; },
        cancel: async () => { up(); subscription.status = "canceled"; },
      },
      customers: { retrieve: async () => customer, update: async (_id: string, change: Row) => Object.assign(customer, change) },
      refunds: {
        list: async ({ payment_intent }: Row) => ({ data: refunds.filter((r) => r.payment_intent === payment_intent) }),
        create: async (refund: Row) => { up(); refunds.push({ status: "succeeded", ...refund }); return refund; },
      },
    }),
  },
});
const { runCancellationsJob } = await import("./billing/server/cancellations.ts");

const part = { source: "inv", payment: "pi_1", paid: 29000, paidAt: "2026-12-23T10:00:00Z", period: "yearly", codes: 24, used: 2, currency: "eur" };
const row = () => db.tables.cancellations[0];
const run = () => runCancellationsJob("https://example.com");

beforeEach(() => {
  refunds.length = emails.length = alerts.length = 0;
  stripeDown = emailDown = false;
  subscription = { id: "sub_1", status: "active", customer: "cus_1" };
  customer = { id: "cus_1", balance: 0 };
  db.tables = {
    subscriptions: [{ id: "plan", stripe_subscription_id: "sub_1" }],
    cancellations: [{
      id: "c1", kind: "plan", status: "open", user_id: "buyer", order_id: null, subscription_id: "plan", name: "Anna", email: "anna@example.com",
      locale: "en", contract: "business", submitted_at: "2026-12-26T11:00:00Z", created_at: "2026-12-26T11:00:00Z", parts: [part], email_sent_at: null,
    }],
  };
});

test("ends the plan, returns the money and confirms by email, once", async () => {
  assert.deepEqual(await run(), { ok: true, finished: 1, waiting: 0 });
  await run();
  assert.equal(subscription.status, "canceled");
  assert.deepEqual(refunds.map((r) => r.amount), [26583]);
  assert.deepEqual([row().status, row().refunded, emails.length], ["done", 26583, 1]);
});

test("Stripe is down: the buyer still gets the confirmation, and the next run returns the money", async () => {
  stripeDown = true;
  assert.equal((await run()).ok, false);
  assert.deepEqual([row().status, emails.length, alerts.length], ["open", 1, 1]);
  stripeDown = false;
  assert.equal((await run()).ok, true);
  assert.deepEqual([row().status, refunds.length, emails.length], ["done", 1, 1]);
});

test("email is down: the money goes back, and the confirmation is sent later", async () => {
  emailDown = true;
  await run();
  assert.deepEqual([row().status, row().email_sent_at, refunds.length], ["done", null, 1]);
  emailDown = false;
  await run();
  assert.deepEqual([emails.length, refunds.length], [1, 1]);
});

test("a refund that Stripe took but we did not save is not sent twice", async () => {
  refunds.push({ payment_intent: "pi_1", amount: 26583, status: "succeeded", metadata: { cancellation: "c1" } });
  await run();
  assert.deepEqual([refunds.length, row().refunded], [1, 26583]);
});

test("money already returned another way counts, and a used code never sees a full refund", async () => {
  refunds.push({ payment_intent: "pi_1", amount: 10000, status: "succeeded", metadata: {} });
  await run();
  assert.equal(refunds.reduce((sum, r) => sum + Number(r.amount), 0), 28999);
});

test("a failed refund does not count as returned", async () => {
  refunds.push({ payment_intent: "pi_1", amount: 26583, status: "failed", metadata: { cancellation: "c1" } });
  await run();
  assert.equal(refunds.filter((r) => r.status === "succeeded").length, 1);
});

test("credit from a cheaper plan is taken back when the payments behind it are refunded", async () => {
  customer.balance = -5000;
  row().parts = [part, { ...part, source: "inv2", payment: null, paid: 0, codes: 0, used: 0, paidAt: "2026-12-24T10:00:00Z" }];
  await run();
  assert.equal(customer.balance, 0);
});

test("a request sent without signing in moves no money by itself", async () => {
  Object.assign(row(), { kind: "request", subscription_id: null, parts: [] });
  assert.deepEqual(await run(), { ok: true, finished: 1, waiting: 1 });
  assert.deepEqual([row().status, refunds.length, subscription.status, emails.length], ["open", 0, "active", 1]);
});
