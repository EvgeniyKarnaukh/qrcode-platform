import "server-only";
import { getCurrentAdmin } from "@/modules/auth/server";
import { serviceSupabase } from "@/modules/core/server";
import type { FoundOption } from "../domain/source.ts";
import { shareInput, type ShareInput } from "../domain/share.ts";

export type SourceRow = { source: string | null; medium: string; campaign: string; livemode: boolean; orders: number; euros: number; average: number; stopped: number };
export type FoundRow = { answer: FoundOption; livemode: boolean; orders: number; euros: number };
export type ShareLink = ShareInput & { id: string; created_at: string; archived_at: string | null };

async function adminDb() {
  if (!await getCurrentAdmin()) throw new Error("Not allowed");
  return serviceSupabase();
}
export async function sourceReport(period: "7" | "30" | "90" | "all", touch: "first" | "last") {
  const db = await adminDb();
  const p_since = period === "all" ? null : new Date(Date.now() - Number(period) * 86400000).toISOString();
  const [sources, found, links] = await Promise.all([
    db.rpc("marketing_sources", { p_since, p_touch: touch }),
    db.rpc("marketing_found", { p_since }),
    db.from("share_links").select("id,name,channel,path,campaign,created_at,archived_at").order("created_at", { ascending: false }).returns<ShareLink[]>(),
  ]);
  if (sources.error || found.error || links.error) throw new Error("Could not load source report");
  return { sources: (sources.data ?? []) as SourceRow[], found: (found.data ?? []) as FoundRow[], links: links.data ?? [] };
}
export async function createShareLink(form: FormData) {
  const db = await adminDb();
  const input = shareInput(form.get("name"), form.get("channel"), form.get("path"));
  if (!input) return false;
  // Unique slug even when the name has already been used.
  for (let i = 0; i < 5; i++) {
    const campaign = i === 0 ? input.campaign : input.campaign.slice(0, 49) + "-" + crypto.randomUUID().slice(0, 8);
    const { error } = await db.from("share_links").insert({ ...input, campaign });
    if (!error) return true;
    if (error.code !== "23505") return false;
  }
  return false;
}
export async function archiveShareLink(id: string) {
  const db = await adminDb();
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  await db.from("share_links").update({ archived_at: new Date().toISOString() }).eq("id", id).is("archived_at", null);
}
