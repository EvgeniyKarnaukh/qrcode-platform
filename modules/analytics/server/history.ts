import "server-only";
import { getCodeById } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";
import { comparisonPeriods, compareScanPeriods, summarize, type AdvancedPeriod, type DailyCount } from "../domain/stats.ts";

type HistoryCount = DailyCount & { codeId: string };
type Row = { code_id: string; day: string; country: string; device: DailyCount["device"]; os: DailyCount["os"]; scans: number };

/** Read every scan row of the already-authorized code IDs; never truncate at a default PostgREST limit. */
export async function scanHistory(codeIds: readonly string[], from?: string, to?: string): Promise<HistoryCount[]> {
  const result: HistoryCount[] = [];
  const pageSize = 500;
  for (let group = 0; group < codeIds.length; group += 100) {
    const ids = codeIds.slice(group, group + 100);
    for (let offset = 0; ; offset += pageSize) {
      let query = serviceSupabase().from("scan_daily").select("code_id,day,country,device,os,scans").in("code_id", ids);
      if (from) query = query.gte("day", from);
      if (to) query = query.lte("day", to);
      const { data, error } = await query.order("code_id").order("day").order("country").order("device").order("os")
        .range(offset, offset + pageSize - 1).returns<Row[]>();
      if (error) throw new Error(`read scan history failed: ${error.message}`);
      result.push(...(data ?? []).map(r => ({ codeId: r.code_id, day: r.day, country: r.country, device: r.device, os: r.os, scans: r.scans })));
      if ((data?.length ?? 0) < pageSize) break;
    }
  }
  return result;
}

export async function getAdvancedCodeStats(accountId: string, codeId: string, period: AdvancedPeriod, now = new Date()) {
  const code = await getCodeById(codeId);
  if (!code || code.ownerId !== accountId || code.status === "pending_payment") return null;
  const dates = comparisonPeriods(period, now);
  const rows = await scanHistory([codeId], dates.previousFrom, dates.to);
  const stats = summarize(rows, dates.from, dates.to);
  const previous = summarize(rows, dates.previousFrom, dates.previousTo);
  return { code, stats, comparison: compareScanPeriods(stats.total, previous.total) };
}
