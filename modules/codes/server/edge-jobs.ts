import "server-only";
import { alertOps, serviceSupabase } from "@/modules/core/server";
import { QUEUE_ALERT_ATTEMPTS, planReconcile, queueBackoffMinutes, type RedirectRecord } from "@/modules/redirect";
import { isEdgeConfigured, listEdgeRecords, stampEdgeHealth, writeRedirectRecords } from "@/modules/redirect/server";
import { inChunks } from "../domain/chunks.ts";
import { COLUMNS, fromRow, toRedirectRecord, type Code, type CodeRow } from "./repository.ts";

/**
 * Keeps Cloudflare KV equal to Supabase (ADR 0002, ADR 0006):
 * 1. every write: KV write with inline retries, then a re-read so the newest version wins;
 * 2. what still fails goes to code_edge_sync_queue, drained every 10 minutes;
 * 3. a daily reconciliation compares every code with KV and repairs any drift.
 */

const db = () => serviceSupabase();

/**
 * Called after every change to a code in Supabase. Never throws: the change itself already succeeded.
 * Returns false when KV could not be written now and the change waits in the retry queue
 * (true when it was written, or when the edge is not configured, as on previews).
 */
export async function syncEdge(code: Code): Promise<boolean> {
  if (!isEdgeConfigured()) return true;
  try {
    let current: Code | null = code;
    for (let round = 0; round < 2 && current; round++) {
      const record = toRedirectRecord(current);
      if (!record) return true;
      const result = await writeRedirectRecords([{ slug: current.slug, record }]);
      if (!result.ok) {
        await enqueue(current.slug, result.error);
        return false;
      }
      // Two edits racing can land in KV in the wrong order. Re-read: if Supabase moved on, write again.
      const latest = await readBySlug(current.slug);
      current = latest && latest.updatedAt !== current.updatedAt ? latest : null;
    }
  } catch (error) {
    await enqueue(code.slug, error instanceof Error ? error.message : String(error));
    return false;
  }
  return true;
}

/**
 * syncEdge for many codes made together (a tender batch of 1,000): one bulk KV write instead of
 * one request per code, which would take minutes and hit Cloudflare's API rate limit. Same
 * guarantees: what fails goes to the retry queue, and a code edited meanwhile is written again.
 */
export async function syncEdgeMany(codes: Code[]): Promise<void> {
  if (!isEdgeConfigured()) return;
  for (let i = 0; i < codes.length; i += 1000) {
    const chunk = codes.slice(i, i + 1000);
    const entries = chunk.flatMap((code) => {
      const record = toRedirectRecord(code);
      return record ? [{ slug: code.slug, record }] : [];
    });
    try {
      const result = await writeRedirectRecords(entries);
      if (!result.ok) await enqueueMany(result.failedSlugs, result.error);
      const written = new Map(chunk.map((code) => [code.id, code.updatedAt]));
      for (const latest of await readByIds([...written.keys()])) {
        if (latest.updatedAt !== written.get(latest.id)) await syncEdge(latest);
      }
    } catch (error) {
      await enqueueMany(entries.map((e) => e.slug), error instanceof Error ? error.message : String(error));
    }
  }
}

async function readByIds(ids: string[]): Promise<Code[]> {
  const rows = await inChunks(ids, async (chunk) => {
    const { data, error } = await db().from("codes").select(COLUMNS).in("id", chunk).returns<CodeRow[]>();
    if (error) throw new Error(error.message);
    return data ?? [];
  });
  return rows.map(fromRow);
}

async function readBySlug(slug: string): Promise<Code | null> {
  const { data, error } = await db().from("codes").select(COLUMNS).eq("slug", slug).maybeSingle<CodeRow>();
  if (error) throw new Error(error.message);
  return data ? fromRow(data) : null;
}

const enqueue = (slug: string, error: string) => enqueueMany([slug], error);

async function enqueueMany(slugs: string[], error: string) {
  if (slugs.length === 0) return;
  const { error: dbError } = await db()
    .from("code_edge_sync_queue")
    .upsert(
      slugs.map((slug) => ({ slug, last_error: error.slice(0, 500), next_attempt_at: minutesFromNow(1) })),
      { onConflict: "slug", ignoreDuplicates: false },
    );
  if (dbError) {
    await alertOps(
      "Edge sync: could not queue a failed KV write",
      `${slugs.length === 1 ? "Code" : `${slugs.length} codes, from`} ${slugs[0]}: KV write failed (${error}) and the retry queue is unreachable (${dbError.message}). The daily reconciliation will repair it.`,
    );
  }
}

const minutesFromNow = (m: number) => new Date(Date.now() + m * 60_000).toISOString();

export interface EdgeJobResult {
  job: "retry" | "reconcile";
  ok: boolean;
  checked: number;
  repaired: number;
  failed: number;
  orphans: number;
  detail?: string;
}

async function recordRun(result: EdgeJobResult, startedAt: string) {
  await db()
    .from("code_edge_sync_runs")
    .insert({ ...result, detail: result.detail?.slice(0, 2000) ?? null, started_at: startedAt, finished_at: new Date().toISOString() });
}

/** Retries queued KV writes that are due. Always writes the current Supabase version. */
export async function drainEdgeQueue(): Promise<EdgeJobResult> {
  const startedAt = new Date().toISOString();
  const result: EdgeJobResult = { job: "retry", ok: true, checked: 0, repaired: 0, failed: 0, orphans: 0 };
  if (!isEdgeConfigured()) return { ...result, detail: "edge not configured" };

  const { data: due, error } = await db()
    .from("code_edge_sync_queue")
    .select("slug, attempts")
    .lte("next_attempt_at", startedAt)
    .order("next_attempt_at")
    .limit(500)
    .returns<{ slug: string; attempts: number }[]>();
  if (error) throw new Error(`read retry queue failed: ${error.message}`);
  if (!due?.length) return result;
  result.checked = due.length;

  const { data: rows, error: codesError } = await db()
    .from("codes")
    .select(COLUMNS)
    .in("slug", due.map((d) => d.slug))
    .returns<CodeRow[]>();
  if (codesError) throw new Error(`read codes failed: ${codesError.message}`);
  const entries = (rows ?? [])
    .map((row) => ({ slug: row.slug, record: toRedirectRecord(fromRow(row)) }))
    .filter((e): e is { slug: string; record: RedirectRecord } => e.record !== null);

  const write = await writeRedirectRecords(entries);
  if (write.ok) {
    await db().from("code_edge_sync_queue").delete().in("slug", due.map((d) => d.slug));
    result.repaired = entries.length;
  } else {
    result.ok = false;
    result.failed = due.length;
    result.detail = write.error;
    const alerting: string[] = [];
    for (const item of due) {
      const attempts = item.attempts + 1;
      if (attempts === QUEUE_ALERT_ATTEMPTS || attempts % 50 === 0) alerting.push(`${item.slug} (${attempts} tries)`);
      await db()
        .from("code_edge_sync_queue")
        .update({ attempts, last_error: write.error.slice(0, 500), next_attempt_at: minutesFromNow(queueBackoffMinutes(attempts)) })
        .eq("slug", item.slug);
    }
    if (alerting.length) {
      await alertOps(
        "Edge sync: KV writes keep failing",
        `These codes are not updated at the edge yet: ${alerting.join(", ")}.\nLast error: ${write.error}\nScans still work: the Worker falls back to the app for missing codes, but changed links may show the old destination until this is fixed. Check the Cloudflare API token and KV namespace.`,
      );
    }
  }
  await recordRun(result, startedAt);
  return result;
}

/** Compares every resolvable code in Supabase with KV and rewrites any that differ. */
export async function reconcileEdge(): Promise<EdgeJobResult> {
  const startedAt = new Date().toISOString();
  const result: EdgeJobResult = { job: "reconcile", ok: true, checked: 0, repaired: 0, failed: 0, orphans: 0 };
  if (!isEdgeConfigured()) return { ...result, detail: "edge not configured" };

  try {
    const truth = new Map<string, RedirectRecord>();
    const page = 1000;
    for (let from = 0; ; from += page) {
      const { data, error } = await db()
        .from("codes")
        .select(COLUMNS)
        .neq("status", "pending_payment")
        .order("id")
        .range(from, from + page - 1)
        .returns<CodeRow[]>();
      if (error) throw new Error(`read codes failed: ${error.message}`);
      for (const row of data ?? []) {
        const record = toRedirectRecord(fromRow(row));
        if (record) truth.set(row.slug, record);
      }
      if (!data || data.length < page) break;
    }
    result.checked = truth.size;

    const plan = planReconcile(truth, await listEdgeRecords());
    result.orphans = plan.orphans.length;
    for (let i = 0; i < plan.write.length; i += 1000) {
      const chunk = plan.write.slice(i, i + 1000).map((slug) => ({ slug, record: truth.get(slug)! }));
      const write = await writeRedirectRecords(chunk);
      if (write.ok) result.repaired += chunk.length;
      else {
        result.failed += chunk.length;
        result.detail = write.error;
        for (const { slug } of chunk) await enqueue(slug, write.error);
      }
    }
    result.ok = result.failed === 0;
    if (result.ok) await stampEdgeHealth(new Date().toISOString());

    if (result.failed || result.orphans || result.repaired) {
      await alertOps(
        result.failed ? "Edge reconciliation could not repair KV" : "Edge reconciliation found drift",
        [
          `Checked ${result.checked} codes. Repaired ${result.repaired}, failed ${result.failed}, orphan KV keys ${result.orphans}.`,
          plan.write.length ? `Rewritten: ${plan.write.slice(0, 50).join(", ")}${plan.write.length > 50 ? " …" : ""}` : "",
          plan.orphans.length ? `In KV but not resolvable in Supabase (not deleted): ${plan.orphans.slice(0, 50).join(", ")}` : "",
          result.detail ? `Last error: ${result.detail}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      );
    }
  } catch (error) {
    result.ok = false;
    result.detail = error instanceof Error ? error.message : String(error);
    await alertOps("Edge reconciliation failed", result.detail);
  }
  await recordRun(result, startedAt);
  return result;
}

export interface EdgeHealth {
  ok: boolean;
  database: boolean;
  queue: { pending: number; oldestMinutes: number | null };
  lastReconcile: { at: string | null; ok: boolean | null; hoursAgo: number | null };
}

/** For /api/health: fails when the database is down, a write is stuck for an hour, or reconciliation stopped. */
export async function edgeHealth(): Promise<EdgeHealth> {
  const health: EdgeHealth = {
    ok: false,
    database: false,
    queue: { pending: 0, oldestMinutes: null },
    lastReconcile: { at: null, ok: null, hoursAgo: null },
  };
  const [queue, runs] = await Promise.all([
    db().from("code_edge_sync_queue").select("created_at", { count: "exact" }).order("created_at").limit(1),
    db().from("code_edge_sync_runs").select("ok, finished_at").eq("job", "reconcile").order("started_at", { ascending: false }).limit(1),
  ]);
  if (queue.error || runs.error) return health;
  health.database = true;
  health.queue.pending = queue.count ?? 0;
  const oldest = queue.data?.[0]?.created_at as string | undefined;
  if (oldest) health.queue.oldestMinutes = Math.round((Date.now() - Date.parse(oldest)) / 60_000);
  const last = runs.data?.[0] as { ok: boolean; finished_at: string | null } | undefined;
  if (last?.finished_at) {
    health.lastReconcile = {
      at: last.finished_at,
      ok: last.ok,
      hoursAgo: Math.round(((Date.now() - Date.parse(last.finished_at)) / 3_600_000) * 10) / 10,
    };
  }
  const queueOk = (health.queue.oldestMinutes ?? 0) < 60;
  // Without Cloudflare settings (previews) there is no edge to judge. With them, a missing run is a failure.
  const reconcileOk = !isEdgeConfigured() || (last !== undefined && last.ok && (health.lastReconcile.hoursAgo ?? 99) < 26);
  health.ok = queueOk && reconcileOk;
  return health;
}
