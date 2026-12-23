import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { codeRow, FakeDb, stubImports } from "./testing.ts";
import { opensOnHost, parseRedirectRecord, resolveRedirect, type RedirectRecord } from "./redirect/index.ts";

/** C-16 findings F08 and F09: a paid code keeps redirecting (ADR 0003, ADR 0006). */

const db = new FakeDb({}, { code_edge_sync_queue: ["slug"] });
const kv = new Map<string, RedirectRecord>();
let beforeKvWrite: () => Promise<void> = async () => {};
let kvFails = false;
let alerts = 0;

stubImports({
  "@/modules/core/server": { serviceSupabase: () => db, alertOps: async () => void alerts++ },
  "@/modules/files/server": { storeDesign: async (style: unknown) => style },
  "@/modules/redirect/server": {
    isEdgeConfigured: () => true,
    stampEdgeHealth: async () => true,
    listEdgeRecords: async () => new Map([...kv].map(([slug, r]) => [slug, { updatedAt: r.updatedAt, status: r.status }])),
    writeRedirectRecords: async (entries: { slug: string; record: RedirectRecord }[]) => {
      const copy = structuredClone(entries);
      await beforeKvWrite();
      if (kvFails) return { ok: false, error: "HTTP 500", retryable: true, failedSlugs: copy.map((e) => e.slug) };
      for (const { slug, record } of copy) kv.set(slug, record);
      return { ok: true };
    },
  },
});
const { fromRow, toRedirectRecord } = await import("./codes/server/repository.ts");
const { drainEdgeQueue, reconcileEdge, syncEdge } = await import("./codes/server/edge-jobs.ts");

const queue = () => db.tables.code_edge_sync_queue;
const code = (values = {}) => fromRow(codeRow(values) as never);
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

/** The buyer won the dispute: a newer version reaches the database and KV. */
async function restoreMeanwhile() {
  beforeKvWrite = async () => {};
  Object.assign(db.tables.codes[0], { status: "active", updated_at: db.now() });
  await syncEdge(fromRow(db.tables.codes[0] as never));
  assert.equal(kv.get("test")?.status, "active");
}

beforeEach(() => {
  db.tables = { codes: [codeRow({ status: "disputed" })], code_edge_sync_queue: [], code_edge_sync_runs: [] };
  db.before = () => {};
  kv.clear();
  beforeKvWrite = async () => {};
  kvFails = false;
  alerts = 0;
});

for (const status of ["active", "archived"]) {
  test(`F08: a paid ${status} code without an owner still redirects`, () => {
    const record = toRedirectRecord(code({ owner_id: null, status }));
    assert.deepEqual(resolveRedirect(record), { kind: "redirect", location: "https://example.com/" });
    // The Worker in production reads it from KV and accepts it as it is.
    assert.deepEqual(parseRedirectRecord(JSON.parse(JSON.stringify(record))), record);
  });
}

test("F08: a code without an owner that was never paid does not resolve", () => {
  assert.equal(toRedirectRecord(code({ owner_id: null, status: "pending_payment", paid_at: null })), null);
});

test("F08: a code without an owner opens on the domain it was printed with, and on no other", () => {
  const record = toRedirectRecord(code({ owner_id: null, link_host: "go.brand.com" }))!;
  assert.equal(opensOnHost(record, "go.brand.com", null), true);
  assert.equal(opensOnHost(record, "go.other.com", { v: 1, accountId: "stranger" }), false);
});

test("F08: the reconciliation puts a paid code without an owner back into KV", async () => {
  db.tables.codes = [codeRow({ owner_id: null })];
  const result = await reconcileEdge();
  assert.deepEqual([result.ok, result.repaired, result.orphans], [true, 1, 0]);
  assert.equal(kv.get("test")?.destination, "https://example.com/");
});

test("F09: a stale retry never leaves a restored code stopped", async () => {
  queue().push({ slug: "test", attempts: 1, next_attempt_at: minutesAgo(1) });
  beforeKvWrite = restoreMeanwhile;
  const result = await drainEdgeQueue();
  assert.equal(kv.get("test")?.status, "active");
  assert.equal(result.ok, true);
  assert.deepEqual(queue(), []);
});

test("F09: a stale reconciliation never leaves a restored code stopped", async () => {
  beforeKvWrite = restoreMeanwhile;
  await reconcileEdge();
  assert.equal(kv.get("test")?.status, "active");
});

test("F09: a change queued while the queue is drained stays queued", async () => {
  queue().push({ slug: "test", attempts: 1, next_attempt_at: minutesAgo(1) });
  beforeKvWrite = async () => {
    beforeKvWrite = async () => {};
    queue()[0].next_attempt_at = new Date(Date.now() + 60_000).toISOString();
  };
  await drainEdgeQueue();
  assert.equal(queue().length, 1);
});

test("F09: a write that cannot be checked afterwards stays queued", async () => {
  queue().push({ slug: "test", attempts: 1, next_attempt_at: minutesAgo(1) });
  let reads = 0;
  db.before = ({ table }) => (table === "codes" && ++reads === 2 ? { message: "database down" } : undefined);
  const result = await drainEdgeQueue();
  assert.equal(result.ok, false);
  assert.equal(queue()[0].attempts, 2);
});

test("a failed KV write goes to the queue and the next drain repairs it", async () => {
  kvFails = true;
  assert.equal(await syncEdge(code()), false);
  assert.equal(queue().length, 1);
  kvFails = false;
  db.tables.codes = [codeRow({ destination: "https://example.org/new" })];
  queue()[0].next_attempt_at = minutesAgo(1);
  await drainEdgeQueue();
  assert.equal(kv.get("test")?.destination, "https://example.org/new");
  assert.deepEqual(queue(), []);
});
