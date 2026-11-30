import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import type { ScanReceipt } from "../domain/scan.ts";

/**
 * Counts scans in the daily table. The database skips ids it has already
 * counted and codes whose owner turned counting off. Never throws: a lost
 * scan count must not break a redirect.
 */
export async function recordScans(receipts: ScanReceipt[]): Promise<number> {
  if (receipts.length === 0) return 0;
  try {
    const { data, error } = await serviceSupabase().rpc("analytics_record_scans", { p_scans: receipts });
    if (error) {
      console.error(`[analytics] record scans failed: ${error.message}`);
      return 0;
    }
    return Number(data ?? 0);
  } catch (error) {
    console.error("[analytics] record scans failed", error);
    return 0;
  }
}
