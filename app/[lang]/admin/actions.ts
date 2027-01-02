"use server";

import { pageDestinationLinks } from "@/modules/pages/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCodeForModeration } from "@/modules/codes/server";
import { checkDestination, decideReport, pauseCode, restoreCode } from "@/modules/safety/server";
import { requireAdminAction } from "./_lib/guard";

/** Notices are codes; the page maps them to text (actions cannot know the page language). */
export type AdminNotice = "paused" | "restored" | "restored-unpaid" | "dismissed" | "checked" | "note-required" | "failed" | "edge-failed" | "not-working";

const note = (form: FormData) => String(form.get("note") ?? "").trim().slice(0, 2000);
const UUID = /^[0-9a-f-]{36}$/i;

function back(path: string, notice: AdminNotice): never {
  revalidatePath("/[lang]/admin", "layout");
  redirect(`${path}${path.includes("?") ? "&" : "?"}notice=${notice}`);
}

export async function decideReportAction(form: FormData) {
  const admin = await requireAdminAction();
  const reportId = String(form.get("reportId") ?? "");
  const decision = form.get("decision") === "pause" ? "pause" : "dismiss";
  const text = note(form);
  if (!UUID.test(reportId)) back("/admin/reports", "failed");
  if (!text) back("/admin/reports", "note-required");
  const result = await decideReport({ reportId, decision, actorId: admin.id, note: text });
  if (!result.ok) back("/admin/reports", "failed");
  if (result.edgeUpdated === false) back("/admin/reports", "edge-failed");
  back("/admin/reports", decision === "pause" ? "paused" : "dismissed");
}

export async function pauseCodeAction(form: FormData) {
  const admin = await requireAdminAction();
  const codeId = String(form.get("codeId") ?? "");
  const path = `/admin/codes/${codeId}`;
  const text = note(form);
  if (!UUID.test(codeId)) back("/admin/codes", "failed");
  if (!text) back(path, "note-required");
  const result = await pauseCode({ codeId, reason: "manual", actorId: admin.id, note: text });
  if (!result.ok) back(path, result.reason === "not-working" ? "not-working" : "failed");
  back(path, result.edgeUpdated ? "paused" : "edge-failed");
}

export async function restoreCodeAction(form: FormData) {
  const admin = await requireAdminAction();
  const codeId = String(form.get("codeId") ?? "");
  const path = `/admin/codes/${codeId}`;
  const text = note(form);
  if (!UUID.test(codeId)) back("/admin/codes", "failed");
  if (!text) back(path, "note-required");
  const result = await restoreCode({ codeId, actorId: admin.id, note: text });
  if (!result) back(path, "failed");
  back(path, result.working ? "restored" : "restored-unpaid");
}

export async function checkLinkNowAction(form: FormData) {
  await requireAdminAction();
  const codeId = String(form.get("codeId") ?? "");
  if (!UUID.test(codeId)) back("/admin/codes", "failed");
  const code = await getCodeForModeration(codeId);
  if (!code) back(`/admin/codes/${codeId}`, "failed");
  const links = code.contentType === "page" ? await pageDestinationLinks(code) : [{destination:code.destination,private:false}];
  if (!links.some(link=>link.destination)) back(`/admin/codes/${codeId}`, "failed");
  for (const link of links) if (link.destination) await checkDestination(link.destination, "recheck", code.id, link.private);
  back(`/admin/codes/${codeId}`, "checked");
}
