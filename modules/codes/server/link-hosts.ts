import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { inChunks } from "../domain/chunks.ts";
import { syncEdgeMany } from "./edge-jobs.ts";
import { COLUMNS, fromRow, type Code, type CodeRow } from "./repository.ts";

/** Customer domains in code addresses (ADR 0015). ltqr.net/<slug> keeps working through all of this. */

const PAGE = 500;

/** Codes whose picture shows this domain now, in any account (a transferred code keeps its address). */
export async function countCodesOnHost(host: string): Promise<number> {
  const { count, error } = await serviceSupabase()
    .from("codes")
    .select("id", { count: "exact", head: true })
    .eq("link_host", host);
  if (error) throw new Error(`count codes on domain failed: ${error.message}`);
  return count ?? 0;
}

/**
 * Gives all working codes of the account one address: a domain, or null for ltqr.net.
 * The caller checks that the domain belongs to the account. Returns how many changed.
 */
export async function setLinkHostForAll(ownerId: string, host: string | null): Promise<number> {
  const db = serviceSupabase();
  let changed = 0;
  for (;;) {
    let query = db.from("codes").select("id").eq("owner_id", ownerId).in("status", ["active", "archived"]);
    query = host === null ? query.not("link_host", "is", null) : query.or(`link_host.is.null,link_host.neq.${host}`);
    const { data: ids, error } = await query
      .order("id")
      .limit(PAGE)
      .returns<{ id: string }[]>()
      // Each round repeats the same request; a page render would otherwise return the first answer again.
      .abortSignal(new AbortController().signal);
    if (error) throw new Error(`read codes for domain failed: ${error.message}`);
    if (!ids?.length) return changed;
    const updated: Code[] = [];
    try {
      await inChunks(ids.map((r) => r.id), async (chunk) => {
        const { data, error: updateError } = await db
          .from("codes")
          .update({ link_host: host })
          .in("id", chunk)
          .eq("owner_id", ownerId)
          .in("status", ["active", "archived"])
          .select(COLUMNS)
          .returns<CodeRow[]>();
        if (updateError) throw new Error(`set code domain failed: ${updateError.message}`);
        updated.push(...(data ?? []).map(fromRow));
        return [];
      });
    } finally {
      await syncEdgeMany(updated);
    }
    if (updated.length === 0) return changed; // every one changed state meanwhile
    changed += updated.length;
  }
}

/** After a domain is disconnected: codes no longer answer on it. */
export async function forgetLinkHost(host: string): Promise<void> {
  const db = serviceSupabase();
  const { data, error } = await db.rpc("forget_link_host", { p_host: host });
  if (error) throw new Error(`forget domain failed: ${error.message}`);
  const ids = (data ?? []) as string[];
  const rows = await inChunks(ids, async (chunk) => {
    const { data: codes, error: readError } = await db.from("codes").select(COLUMNS).in("id", chunk).returns<CodeRow[]>();
    if (readError) throw new Error(readError.message);
    return codes ?? [];
  });
  await syncEdgeMany(rows.map(fromRow));
}
