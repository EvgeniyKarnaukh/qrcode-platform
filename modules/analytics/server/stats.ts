import "server-only";
import { getCodeById } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";
import { utcDay } from "../domain/scan.ts";
import { periodStart, summarize, type CodeStats, type DailyCount, type Period } from "../domain/stats.ts";

const ROW_LIMIT = 20000;

/** Stats of one code for its owner, or null when the code is not theirs. */
export async function getCodeStats(ownerId: string, codeId: string, period: Period, now = new Date()) {
  const code = await getCodeById(codeId);
  if (!code || code.ownerId !== ownerId || code.status === "pending_payment") return null;
  const from = periodStart(period, now);
  const to = utcDay(now);
  const rows = await dailyRows([codeId], from, to);
  return { code, stats: summarize(rows, from, to) satisfies CodeStats };
}

/** Daily rows of some codes between two UTC days (inclusive). */
export async function dailyRows(codeIds: string[], from: string, to: string): Promise<(DailyCount & { codeId: string })[]> {
  if (codeIds.length === 0) return [];
  const { data, error } = await serviceSupabase()
    .from("scan_daily")
    .select("code_id, day, country, device, os, scans")
    .in("code_id", codeIds)
    .gte("day", from)
    .lte("day", to)
    .limit(ROW_LIMIT)
    .returns<{ code_id: string; day: string; country: string; device: DailyCount["device"]; os: DailyCount["os"]; scans: number }[]>();
  if (error) throw new Error(`read scans failed: ${error.message}`);
  return (data ?? []).map((r) => ({ codeId: r.code_id, day: r.day, country: r.country, device: r.device, os: r.os, scans: r.scans }));
}

/** Scans per code of one owner over the last `days` days (dashboard list). Empty on failure. */
export async function getScanTotals(ownerId: string, days: number, now = new Date()): Promise<Map<string, number>> {
  const totals = new Map<string, number>();
  try {
    const { data, error } = await serviceSupabase().rpc("analytics_totals_by_code", {
      p_owner: ownerId,
      p_since: periodStart(days, now),
    });
    if (error) throw error;
    for (const r of (data ?? []) as { code_id: string; scans: number }[]) totals.set(r.code_id, Number(r.scans));
  } catch (error) {
    console.error("[analytics] totals failed", error);
  }
  return totals;
}

/** Scans per code of one owner on one UTC day (`YYYY-MM-DD`), only codes with scans. Throws on failure. */
export async function scanTotalsOnDay(ownerId: string, day: string): Promise<Map<string, number>> {
  const { data, error } = await serviceSupabase().rpc("analytics_totals_on_day", { p_owner: ownerId, p_day: day });
  if (error) throw new Error(`scan totals failed: ${error.message}`);
  return new Map(((data ?? []) as { code_id: string; scans: number }[]).map((r) => [r.code_id, Number(r.scans)]));
}
