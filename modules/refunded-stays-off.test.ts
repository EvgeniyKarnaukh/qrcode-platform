import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { codeRow, FakeDb, stubImports, type Row } from "./testing.ts";

/** C-16 findings F04 and F07: money that went back never leaves a working code behind. */

const db = new FakeDb({}, { credit_ledger: ["id"] });
db.defaults = { codes: { status: "pending_payment", owner_id: null } };
const ledger = () => db.tables.credit_ledger;
const code = (id = "code") => db.tables.codes.find((row) => row.id === id)!;
const order = () => db.tables.orders[0];
const balance = () => ledger().reduce((sum, row) => sum + Number(row.delta), 0);
/** What billing_spend_credits does when one purchase holds all credits. */
const spend = (ids: string[]) => {
  if (balance() < ids.length) return false;
  for (const id of ids) ledger().push({ ...source, id: `spent-${id}`, user_id: "buyer", code_id: id, delta: -1, reason: "code_created" });
  return true;
};
db.rpcs = {
  billing_credit_balance: balance,
  billing_spend_credits: (args) => spend(args.p_code_ids as string[]),
  billing_revoke_pack_credits: () => 0,
  billing_revoke_invoice_credits: () => 0,
};
let source: Row;

const payment = { refunded: false, disputes: [] as string[] };
const emails: string[] = [];

stubImports({
  "@/modules/core/server": { serviceSupabase: () => db, alertOps: async () => {}, optionalEnv: () => undefined, requireEnv: () => "" },
  "@/modules/files/server": { storeDesign: async (style: unknown) => style },
  "@/modules/auth/server": { ensureAccountForEmail: async () => "buyer", getUserEmails: async () => new Map([["buyer", "a@example.com"]]) },
  "next/server": { connection: async () => {} },
  "@/modules/redirect/server": {
    isEdgeConfigured: () => false,
    listEdgeRecords: async () => new Map(),
    stampEdgeHealth: async () => true,
    writeRedirectRecords: async () => ({ ok: true }),
  },
  "@/modules/safety/server": { unsafeDestinations: async () => new Set() },
  "./notify.ts": {
    adminAlertEmail: () => null,
    fill: (key: string) => key,
    ownerTexts: async () => ({}),
    sendEmail: async (_to: string, subject: string) => void emails.push(subject),
    siteOrigin: () => "https://example.com",
  },
  "./receipts.ts": { sendPurchaseConfirmation: async () => {} },
  "@/modules/billing/server": await billing(),
});

/** The real functions, without the rest of billing's server entry (receipts, checkout). */
async function billing() {
  // Loaded on first use: the stubs above must be in place first.
  const load = async (name: string, file: string, args: unknown[]) => (await import(file))[name](...args);
  const lazy = (file: string, ...names: string[]) =>
    Object.fromEntries(names.map((name) => [name, (...args: unknown[]) => load(name, file, args)]));
  return {
    ...lazy("./billing/server/funding.ts", "applyFunding", "stoppedFunding"),
    ...lazy("./billing/server/credits.ts", "codeIdsPaidWithCredits", "creditBalance", "spendCreditsForCodes"),
  };
}

stubImports({
  "./stripe.ts": {
    stripe: () => ({
      paymentIntents: { retrieve: async () => ({ latest_charge: { refunded: payment.refunded } }) },
      disputes: { list: async () => ({ data: payment.disputes.map((status) => ({ status })) }) },
    }),
    isMissing: () => false,
  },
});
const { settlePayment } = await import("./billing/server/settlement.ts");
const { stoppedFunding } = await import("./billing/server/funding.ts");
const { restoreCode } = await import("./safety/server/moderation.ts");
const { createCodesFromCredits, finishCodesPaidWithCredits } = await import("./bulk/server/create.ts");

const refund = () => {
  payment.refunded = true;
  return settlePayment("pi_1", "refunded");
};
const dispute = (status: string) => {
  payment.disputes = [status];
  return settlePayment("pi_1", status === "won" ? "paid" : "disputed");
};
/** Runs `event` from start to end once, right after the first matching request reached the database. */
const during = (table: string, action: string, event: () => Promise<unknown>) => {
  let done = false;
  db.after = async (request) => {
    if (done || request.table !== table || request.action !== action) return;
    done = true;
    await event();
  };
};
/** Runs the refund from start to end right before a code is turned on. */
const refundBeforeActivation = () => {
  db.before = async ({ table, action }) => {
    if (table !== "codes" || action !== "update") return;
    db.before = () => {};
    await refund();
  };
};
const restore = () => restoreCode({ codeId: "code", actorId: "admin", note: "fine now" });

beforeEach(() => {
  db.tables = {
    codes: [codeRow({})],
    orders: [{ id: "order", code_id: "code", sku: "permanent_single", status: "paid", stripe_payment_intent_id: "pi_1" }],
    credit_ledger: [],
    subscription_invoices: [],
    moderation_actions: [],
  };
  db.before = () => {};
  db.after = () => {};
  source = { order_id: "order", subscription_invoice_id: null };
  Object.assign(payment, { refunded: false, disputes: [] });
  emails.length = 0;
});

const paused = () => {
  code().status = "blocked";
  db.tables.moderation_actions.push({ id: 1, code_id: "code", action: "pause", reason: "report", previous_status: "archived" });
};
/** Ten credits from a pack, or from a subscription invoice. */
const credits = (from: "pack" | "invoice" = "pack") => {
  db.tables.codes = [];
  if (from === "pack") Object.assign(order(), { code_id: null, sku: "pack_10" });
  else {
    db.tables.orders = [];
    db.tables.subscription_invoices = [{ id: "invoice", status: "paid", stripe_payment_intent_id: "pi_1" }];
    source = { order_id: null, subscription_invoice_id: "invoice" };
  }
  ledger().push({ ...source, id: "purchase", user_id: "buyer", code_id: null, delta: 10, reason: "pack_purchase" });
};
/** A bulk create that was cut off after the credit was taken and before the code was turned on. */
const interrupted = () => {
  db.tables.codes = [codeRow({ status: "pending_payment", owner_id: null, paid_at: null, batch_id: "batch" })];
  assert.equal(spend(["code"]), true);
};
const item = { destination: "https://example.com/", name: null };

// F04

test("F04: a refund replaces an abuse pause, so ending the pause cannot turn the code on", async () => {
  paused();
  await refund();
  assert.equal(code().status, "refunded");
  assert.equal(await restore(), null);
  assert.equal(code().status, "refunded");
});

test("F04: a pause ends exactly as before when the purchase is paid", async () => {
  paused();
  assert.deepEqual(await restore(), { working: true });
  assert.equal(code().status, "archived");
  assert.deepEqual(emails, ["ownerRestoredSubject"]);
});

test("F04: a dispute keeps the pause, and ending the pause leaves the code disputed", async () => {
  paused();
  await dispute("needs_response");
  assert.equal(code().status, "blocked");
  assert.deepEqual(await restore(), { working: false });
  assert.equal(code().status, "disputed");
  assert.deepEqual(emails, [], "the owner is not told that the code works");
  await dispute("won");
  assert.equal(code().status, "active");
});

test("F04: winning a dispute does not lift an abuse pause", async () => {
  paused();
  await dispute("needs_response");
  await dispute("won");
  assert.equal(code().status, "blocked");
});

test("F04: a code refunded before this fix stays off when its pause ends", async () => {
  paused();
  order().status = "refunded";
  assert.deepEqual(await restore(), { working: false });
  assert.equal(code().status, "refunded");
});

test("F04: a dispute that opens while the pause ends stops the code", async () => {
  paused();
  during("credit_ledger", "select", () => dispute("needs_response"));
  assert.deepEqual(await restore(), { working: false });
  assert.equal(code().status, "disputed");
});

test("F04: a dispute won while the pause ends leaves a working code", async () => {
  paused();
  await dispute("needs_response");
  during("credit_ledger", "select", () => dispute("won"));
  assert.deepEqual(await restore(), { working: true });
  assert.equal(code().status, "active");
});

// F07

for (const from of ["pack", "invoice"] as const) {
  test(`F07: a half-made code is not finished after its ${from} was refunded`, async () => {
    credits(from);
    interrupted();
    await refund();
    assert.equal(await finishCodesPaidWithCredits("buyer"), 0);
    assert.equal(code().status, "pending_payment");
  });

  test(`F07: a half-made code of a paid ${from} is finished`, async () => {
    credits(from);
    interrupted();
    assert.equal(await finishCodesPaidWithCredits("buyer"), 1);
    assert.deepEqual([code().status, code().owner_id], ["active", "buyer"]);
  });

  test(`F07: a refund of the ${from} between taking the credit and turning the code on stops it`, async () => {
    credits(from);
    refundBeforeActivation();
    const result = await createCodesFromCredits("buyer", [item]);
    assert.equal(result.ok, false);
    assert.equal(db.tables.codes[0].status, "refunded");
  });
}

test("F07: a refund while a half-made code is being finished stops it", async () => {
  credits();
  interrupted();
  refundBeforeActivation();
  assert.equal(await finishCodesPaidWithCredits("buyer"), 0);
  assert.equal(code().status, "refunded");
});

test("F07: a half-made code waits for its dispute and is finished once we win", async () => {
  credits();
  interrupted();
  await dispute("needs_response");
  assert.equal(await finishCodesPaidWithCredits("buyer"), 0);
  await dispute("won");
  assert.equal(await finishCodesPaidWithCredits("buyer"), 1);
  assert.equal(code().status, "active");
});

test("F07: codes from credits are made as before, also when the payment check fails", async () => {
  credits();
  assert.equal((await createCodesFromCredits("buyer", [item, item])).ok, true);
  db.before = ({ table }) => (table === "orders" ? { message: "database unavailable" } : undefined);
  const result = await createCodesFromCredits("buyer", [item]);
  assert.deepEqual([result.ok, result.ok && result.created], [true, 1]);
  assert.deepEqual(db.tables.codes.map((row) => row.status), ["active", "active", "active"]);
});

test("only a refund or dispute on record stops a code (ADR 0003)", async () => {
  const none = async () => assert.equal((await stoppedFunding(["code"])).size, 0);
  order().status = "open";
  await none();
  order().status = "refunded";
  db.tables.orders.push({ id: "second", code_id: "code", sku: "permanent_single", status: "paid" });
  await none();
  db.tables.orders = [];
  await none();
});
