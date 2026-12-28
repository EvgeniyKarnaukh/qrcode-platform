import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { FakeDb, stubImports, type Row } from "./testing.ts";
import { emailHash, monthlyLimit, trustpilotTrigger } from "./reviews/domain/invitation.ts";
import { reviewAskFromForm } from "./reviews/domain/ask.ts";

const db = new FakeDb({}, { review_invitations: ["email_hash"] });
const NOW = new Date("2027-02-20T10:00:00Z");
let env: Record<string, string>;
let customers: Row[];
let window: string[];
let sent: { to: string; html: string; idempotencyKey: string }[];
let fail: Error | null;

stubImports({
  "@/modules/core/server": { serviceSupabase: () => db, optionalEnv: (name: string) => env[name] },
  "@/modules/billing/server": { reviewCandidates: async (from: string, to: string) => ((window = [from, to]), customers) },
  "@/modules/notifications/server": {
    isEmailConfigured: () => true,
    sendEmail: async (email: (typeof sent)[number]) => {
      if (fail) throw fail;
      sent.push(email);
      return { state: "sent", id: "1" };
    },
  },
});
const { sendReviewInvitations } = await import("./reviews/server/invite.ts");

const customer = (n: number) => ({ reference: `order-${n}`, email: `buyer${n}@example.com`, name: null });
const asked = () => db.tables.review_invitations;

beforeEach(() => {
  db.tables = { review_invitations: [] };
  env = { TRUSTPILOT_AFS_EMAIL: "afs@trustpilot.example" };
  customers = [customer(1), customer(2)];
  sent = [];
  fail = null;
});

test("switched off, nobody is asked", async () => {
  env = {};
  assert.equal((await sendReviewInvitations(NOW)).enabled, false);
  assert.equal(sent.length, 0);
});

test("asks each customer once, seven days after paying, through Trustpilot's address only", async () => {
  await sendReviewInvitations(NOW);
  const again = await sendReviewInvitations(NOW);
  assert.equal(window[1], "2027-02-13T10:00:00.000Z");
  assert.deepEqual(sent.map((mail) => mail.to), ["afs@trustpilot.example", "afs@trustpilot.example"]);
  assert.equal(again.sent, 0);
  assert.ok(!JSON.stringify(asked()).includes("@"), "no email address is kept");
});

test("a customer asked long ago is not asked again", async () => {
  asked().push({ email_hash: emailHash("Buyer1@example.com"), created_at: "2026-06-01T00:00:00Z" });
  assert.equal((await sendReviewInvitations(NOW)).sent, 1);
});

test("stops at the monthly limit; last month does not count", async () => {
  env.TRUSTPILOT_MONTHLY_LIMIT = "2";
  asked().push({ email_hash: "a", created_at: "2027-02-01T00:00:00Z" }, { email_hash: "b", created_at: "2027-01-31T23:00:00Z" });
  const result = await sendReviewInvitations(NOW);
  assert.deepEqual([result.sent, result.waiting], [1, 1]);
});

test("a refused email is tried again tomorrow, one that timed out is not", async () => {
  customers = [customer(1)];
  fail = new Error("email send failed (500)");
  assert.equal((await sendReviewInvitations(NOW)).ok, false);
  assert.equal(asked().length, 0);
  fail = new DOMException("timed out", "TimeoutError");
  await sendReviewInvitations(NOW);
  assert.equal(asked().length, 1);
});

test("the message carries only name, email and reference, and no name can break out of it", () => {
  const { html } = trustpilotTrigger({ reference: "r1", email: "a@example.com", name: "</script><b>Eve" });
  const json = /<script type="application\/json\+trustpilot">(.*?)<\/script>/.exec(html)![1];
  assert.deepEqual(JSON.parse(json), { recipientName: "</script><b>Eve", recipientEmail: "a@example.com", referenceId: "r1" });
});

test("the answer at checkout: not shown, yes, no", () => {
  const form = new FormData();
  assert.equal(reviewAskFromForm(form), null);
  form.set("reviewShown", "1");
  assert.equal(reviewAskFromForm(form), true);
  form.set("noReview", "on");
  assert.equal(reviewAskFromForm(form), false);
});

test("a wrong limit means the free plan's", () => {
  assert.deepEqual([undefined, "", "many", "-1", "0", "300"].map(monthlyLimit), [50, 50, 50, 50, 0, 300]);
});
