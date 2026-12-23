import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { entitlementsFor } from "./entitlements/index.ts";
import { FakeDb, stubImports, type Row } from "./testing.ts";

/** The limit race noted in docs/agents/reports/C-16.md: requests at the same moment never pass a plan limit together. */

const db = new FakeDb({});
const agency = entitlementsFor("agency");
const account = "00000000-0000-4000-8000-000000000001";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const sent: string[] = [];

stubImports({
  "@/modules/core/server": { serviceSupabase: () => db, optionalEnv: () => undefined },
  "@/modules/entitlements/server": { getEntitlements: async () => agency },
  "@/modules/auth/server": { getUserEmails: async () => new Map([[account, "owner@example.com"]]) },
  "@/modules/codes/server": { countCodesByClient: async () => new Map(), updateOwnedCode: async () => null, getOwnedCodes: async () => [], shortLinkFor: () => "" },
  "@/modules/analytics/server": { scanTotalsOnDay: async () => new Map() },
  "@/modules/workspaces/server": { hasPermission: () => true },
  "next/headers": { cookies: async () => new Map() },
  "./emails.ts": { sendInviteEmail: async ({ to }: { to: string }) => void sent.push(to) },
});
const { createApiKey } = await import("./api/server/keys.ts");
const { createWebhook } = await import("./api/server/webhooks.ts");
const { createClient, setClientArchived } = await import("./workspaces/server/clients.ts");
const { acceptInvite, inviteMember } = await import("./workspaces/server/members.ts");
const { hashToken } = await import("./workspaces/server/tokens.ts");
const { MAX_KEYS_PER_ACCOUNT, MAX_WEBHOOKS_PER_ACCOUNT } = await import("./api/domain/api.ts");

const context = {
  userId: account,
  accountId: account,
  email: "owner@example.com",
  role: "owner",
  permissions: { has: () => true },
} as never;
const rows = (count: number, values: (n: number) => Row) =>
  Array.from({ length: count }, (_, n) => ({ id: uuid(100 + n), account_id: account, created_at: "2026-12-01T00:00:00Z", ...values(n) }));
const errors = (results: { ok: boolean; error?: string }[]) => results.map((r) => (r.ok ? "ok" : r.error));
const PARALLEL = [1, 2, 3];

const SEATS = agency.limits.teamSeats;
const CLIENTS = agency.limits.clientWorkspaces;
const member = (n: number): Row => ({ email: `m${n}@example.com`, role: "editor", user_id: uuid(200 + n), accepted_at: "2026-12-01T00:00:00Z" });
const inFuture = new Date(Date.now() + 86_400_000).toISOString();

beforeEach(() => {
  db.tables = { api_keys: [], webhook_endpoints: [], clients: [], team_members: [] };
  sent.length = 0;
});

test("API keys: parallel requests for the last place never make too many keys", async () => {
  db.tables.api_keys = rows(MAX_KEYS_PER_ACCOUNT - 1, () => ({ revoked_at: null }));
  const results = await Promise.all(PARALLEL.map((n) => createApiKey(context, `key ${n}`)));
  assert.ok(db.tables.api_keys.length <= MAX_KEYS_PER_ACCOUNT);
  assert.equal(results.filter((r) => r.ok).length, db.tables.api_keys.length - (MAX_KEYS_PER_ACCOUNT - 1), "every key given out exists");
  // The place is still there for the next request, and only for one.
  if (!results.some((r) => r.ok)) assert.equal((await createApiKey(context, "retry")).ok, true);
  assert.deepEqual(errors([await createApiKey(context, "one more")]), ["tooMany"]);
});

test("webhooks: parallel requests for the last place never make too many", async () => {
  db.tables.webhook_endpoints = rows(MAX_WEBHOOKS_PER_ACCOUNT - 1, () => ({}));
  const results = await Promise.all(PARALLEL.map((n) => createWebhook(context, `https://example.com/${n}`)));
  assert.ok(db.tables.webhook_endpoints.length <= MAX_WEBHOOKS_PER_ACCOUNT);
  assert.equal(results.filter((r) => r.ok).length, db.tables.webhook_endpoints.length - (MAX_WEBHOOKS_PER_ACCOUNT - 1));
});

test("clients: creating and bringing back at the same time never passes the plan", async () => {
  db.tables.clients = [
    ...rows(CLIENTS - 1, (n) => ({ name: `c${n}`, archived_at: null })),
    { id: uuid(1), account_id: account, name: "old", archived_at: "2026-12-02T00:00:00Z", created_at: "2026-12-01T00:00:00Z" },
  ];
  const active = () => db.tables.clients.filter((row) => (row.archived_at ?? null) === null).length;
  await Promise.all([createClient(context, { name: "new" }), setClientArchived(context, uuid(1), false)]);
  assert.ok(active() <= CLIENTS);
  assert.equal(db.tables.clients.some((row) => row.id === uuid(1)), true, "a client is never deleted by bringing it back");
});

test("clients: bringing back an active client changes nothing, even when all slots are used", async () => {
  db.tables.clients = rows(CLIENTS, (n) => ({ name: `c${n}`, archived_at: null }));
  assert.deepEqual(await setClientArchived(context, uuid(100), false), { ok: true });
  assert.equal(db.tables.clients[0].archived_at, null);
});

test("invites: parallel invites for the last seat never take too many, and no dead link is sent", async () => {
  // The owner has a seat too.
  db.tables.team_members = rows(SEATS - 2, member);
  const results = await Promise.all(
    PARALLEL.map((n) => inviteMember(context, { email: `new${n}@example.com`, role: "editor", locale: "en" })),
  );
  assert.ok(db.tables.team_members.length <= SEATS - 1);
  assert.equal(sent.length, results.filter((r) => r.ok).length);
  assert.equal(db.tables.team_members.length - (SEATS - 2), sent.length);
});

test("invites: renewing expired ones in parallel for the last seat never takes too many", async () => {
  const expired = "2026-12-05T00:00:00Z";
  db.tables.team_members = [
    ...rows(SEATS - 2, member),
    ...PARALLEL.map((n) => ({ id: uuid(n), account_id: account, email: `new${n}@example.com`, role: "viewer", accepted_at: null, invite_expires_at: expired })),
  ];
  const results = await Promise.all(
    PARALLEL.map((n) => inviteMember(context, { email: `new${n}@example.com`, role: "editor", locale: "en" })),
  );
  const open = db.tables.team_members.filter((row) => row.accepted_at === null && row.invite_expires_at !== expired).length;
  assert.ok(open <= 1);
  assert.equal(open, results.filter((r) => r.ok).length);
  assert.equal(db.tables.team_members.length, SEATS + 1, "the invites are still listed");
});

test("joining: parallel accepts for the last seat never pass the plan, and the link still works", async () => {
  // More open invites than seats: possible after a change to a smaller plan.
  const token = (n: number) => String(n).repeat(43);
  db.tables.team_members = [
    ...rows(SEATS - 2, member),
    ...PARALLEL.map((n) => ({
      id: uuid(n), account_id: account, email: `new${n}@example.com`, role: "editor", user_id: null, accepted_at: null,
      invite_expires_at: inFuture, invite_token_hash: hashToken(token(n)),
    })),
  ];
  const join = (n: number) => acceptInvite({ id: uuid(300 + n), email: `new${n}@example.com`, emailConfirmed: true }, token(n));
  const joined = () => db.tables.team_members.filter((row) => row.accepted_at !== null).length;
  const results = await Promise.all(PARALLEL.map(join));
  assert.ok(joined() <= SEATS - 1);
  assert.equal(joined() - (SEATS - 2), results.filter((r) => r.ok).length);
  if (!results.some((r) => r.ok)) assert.equal((await join(1)).ok, true);
  assert.deepEqual(errors([await join(2)]), ["seatsFull"]);
});
