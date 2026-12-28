import "server-only";
import pageMessages from "@/messages/page";
import { getUserEmails } from "@/modules/auth/server";
import { serviceSupabase } from "@/modules/core/server";
import { applyFunding, stoppedFunding } from "@/modules/billing/server";
import { getCodeForModeration, pauseCodeForAbuse, restorePausedCode, shortLinkFor, type Code } from "@/modules/codes/server";
import { adminAlertEmail, fill, ownerTexts, sendEmail, siteOrigin } from "./notify.ts";

export type PauseReason = "report" | "link_check" | "manual";

export interface ModerationAction {
  id: number;
  codeId: string;
  action: "pause" | "restore";
  reason: PauseReason;
  previousStatus: string | null;
  reportId: string | null;
  actorId: string | null;
  note: string | null;
  createdAt: string;
}

export type PauseResult =
  | { ok: true; code: Code; edgeUpdated: boolean }
  | { ok: false; reason: "not-found" | "not-working" };

/**
 * Pauses a code for abuse (ADR 0003 exception) and tells the owner.
 * Owners are never charged again and keep the code; the pause is reviewed within 24 hours.
 */
export async function pauseCode(input: {
  codeId: string;
  reason: PauseReason;
  actorId: string | null;
  note?: string | null;
  reportId?: string | null;
  threats?: string[];
}): Promise<PauseResult> {
  const existing = await getCodeForModeration(input.codeId);
  if (!existing) return { ok: false, reason: "not-found" };
  const paused = await pauseCodeForAbuse(input.codeId);
  if (!paused) return { ok: false, reason: "not-working" };

  await logAction({
    codeId: input.codeId,
    action: "pause",
    reason: input.reason,
    previousStatus: paused.previousStatus,
    reportId: input.reportId ?? null,
    actorId: input.actorId,
    note: input.note ?? null,
  });

  const link = shortLinkFor(siteOrigin(), paused.code);
  const texts = await ownerTexts(paused.code.ownerId);
  const reasonText =
    input.reason === "link_check"
      ? fill("reasonLinkCheck", { threats: (input.threats ?? []).join(", ") || "unsafe" }, texts)
      : texts[input.reason === "report" ? "reasonReport" : "reasonManual"];
  const owner = paused.code.ownerId ? (await getUserEmails([paused.code.ownerId])).get(paused.code.ownerId) : null;
  await sendEmail(
    owner,
    fill("ownerPausedSubject", { slug: paused.code.slug }, texts),
    fill("ownerPausedBody", { link, reason: reasonText, brand: "Lifetime QR Code" }, texts),
  );
  if (input.reason === "link_check") {
    await sendEmail(
      adminAlertEmail(),
      fill("adminPausedSubject", { slug: paused.code.slug }),
      fill("adminPausedBody", {
        slug: paused.code.slug,
        destination: paused.code.contentType === "page" ? pageMessages.en.kind : paused.code.destination ?? "",
        threats: (input.threats ?? []).join(", "),
        owner: owner ?? "unknown",
        adminUrl: `${siteOrigin()}/admin/codes/${paused.code.id}`,
      }),
    );
  }
  return { ok: true, code: paused.code, edgeUpdated: paused.edgeUpdated };
}

/**
 * Ends a pause and puts the code back exactly as it was (working or archived-and-working). If the
 * purchase was refunded or disputed during the pause, the code stays off for that reason instead,
 * and the owner is not told that it works. Null if the code was not paused.
 */
export async function restoreCode(input: {
  codeId: string;
  actorId: string;
  note?: string | null;
}): Promise<{ working: boolean } | null> {
  const lastPause = await lastPauseFor(input.codeId);
  const funding = await stoppedFunding([input.codeId]);
  const to = funding.get(input.codeId) ?? (lastPause?.previousStatus === "archived" ? "archived" : "active");
  const code = await restorePausedCode(input.codeId, to);
  if (!code) return null;
  await logAction({
    codeId: input.codeId,
    action: "restore",
    reason: lastPause?.reason ?? "manual",
    previousStatus: "blocked",
    reportId: lastPause?.reportId ?? null,
    actorId: input.actorId,
    note: input.note ?? null,
  });
  // The payment may have changed at the same moment, when the code was still paused.
  const working = !(await applyFunding([input.codeId], funding)).has(input.codeId);
  if (!working) return { working };
  const owner = code.ownerId ? (await getUserEmails([code.ownerId])).get(code.ownerId) : null;
  const texts = await ownerTexts(code.ownerId);
  await sendEmail(
    owner,
    fill("ownerRestoredSubject", { slug: code.slug }, texts),
    fill("ownerRestoredBody", { link: shortLinkFor(siteOrigin(), code), brand: "Lifetime QR Code" }, texts),
  );
  return { working };
}

export async function listActionsForCode(codeId: string): Promise<ModerationAction[]> {
  const { data } = await serviceSupabase()
    .from("moderation_actions")
    .select("*")
    .eq("code_id", codeId)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data ?? []).map(fromRow);
}

/** Latest pause per code, for showing why each paused code is paused. */
export async function latestPauses(codeIds: string[]): Promise<Map<string, ModerationAction>> {
  if (codeIds.length === 0) return new Map();
  const { data } = await serviceSupabase()
    .from("moderation_actions")
    .select("*")
    .in("code_id", codeIds)
    .eq("action", "pause")
    .order("created_at", { ascending: false });
  const map = new Map<string, ModerationAction>();
  for (const row of data ?? []) if (!map.has(row.code_id)) map.set(row.code_id, fromRow(row));
  return map;
}

async function lastPauseFor(codeId: string): Promise<ModerationAction | null> {
  return (await latestPauses([codeId])).get(codeId) ?? null;
}

async function logAction(a: Omit<ModerationAction, "id" | "createdAt">) {
  const { error } = await serviceSupabase().from("moderation_actions").insert({
    code_id: a.codeId,
    action: a.action,
    reason: a.reason,
    previous_status: a.previousStatus,
    report_id: a.reportId,
    actor_id: a.actorId,
    note: a.note?.slice(0, 2000) ?? null,
  });
  if (error) console.error("[safety] moderation log failed", error.message);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromRow(r: any): ModerationAction {
  return {
    id: r.id,
    codeId: r.code_id,
    action: r.action,
    reason: r.reason,
    previousStatus: r.previous_status,
    reportId: r.report_id,
    actorId: r.actor_id,
    note: r.note,
    createdAt: r.created_at,
  };
}
