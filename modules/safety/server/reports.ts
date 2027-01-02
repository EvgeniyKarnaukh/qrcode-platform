import "server-only";
import { createHash } from "node:crypto";
import { pageDestinationLinks } from "@/modules/pages/server";
import { hostedContentFor } from "@/modules/codes";
import { getCodeBySlug, type Code } from "@/modules/codes/server";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import { REPORTS_PER_IP_PER_HOUR, validateReport, type ReportCategory, type ReportInput, type ReportIssue } from "../domain/report.ts";
import { checkDestination } from "./link-check.ts";
import { pauseCode } from "./moderation.ts";
import { adminAlertEmail, fill, sendEmail, siteOrigin } from "./notify.ts";

export type SubmitReportResult =
  | { ok: true; autoPaused: boolean }
  | { ok: false; error: ReportIssue | "unknown-code" | "rate-limited" | "server" };

export interface AbuseReport {
  id: string;
  codeId: string | null;
  slug: string;
  category: ReportCategory;
  details: string | null;
  reporterEmail: string | null;
  status: "open" | "actioned" | "dismissed";
  dueAt: string;
  handledBy: string | null;
  handledAt: string | null;
  resolutionNote: string | null;
  createdAt: string;
}

export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  const salt = optionalEnv("REPORT_IP_SALT") ?? "lifetimeqrcode-reports";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * A scanner reports a code. We check its page with Google at once: if Google
 * confirms the danger, the code is paused immediately; otherwise a person decides
 * within 24 hours.
 */
export async function submitReport(input: ReportInput & { ip: string | null }): Promise<SubmitReportResult> {
  const valid = validateReport(input);
  if (!valid.ok) return { ok: false, error: valid.issue };
  const db = serviceSupabase();
  const ipHash = hashIp(input.ip);

  if (ipHash) {
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const { count } = await db
      .from("abuse_reports")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if ((count ?? 0) >= REPORTS_PER_IP_PER_HOUR) return { ok: false, error: "rate-limited" };
  }

  let code: Code | null;
  try {
    code = await getCodeBySlug(valid.value.slug);
  } catch {
    return { ok: false, error: "server" };
  }
  if (!code || code.status === "pending_payment") return { ok: false, error: "unknown-code" };

  const { data: report, error } = await db
    .from("abuse_reports")
    .insert({
      code_id: code.id,
      slug: code.slug,
      category: valid.value.category,
      details: valid.value.details,
      reporter_email: valid.value.email,
      ip_hash: ipHash,
    })
    .select("id, due_at")
    .single<{ id: string; due_at: string }>();
  if (error || !report) {
    console.error("[safety] report insert failed", error?.message);
    return { ok: false, error: "server" };
  }

  let autoPaused = false;
  let checkText = "not run";
  // Only web links go to Google. A hosted-page code (ADR 0012) holds Wi-Fi passwords or contact
  // details: check just a contact's website, never send the rest anywhere.
  const hosted = code.contentType === "url" ? null : hostedContentFor(code.contentType, code.destination);
  const links = code.contentType === "page" ? await pageDestinationLinks(code).catch(() => []) :
    [{destination:code.contentType === "url" ? code.destination : hosted?.type === "vcard" && hosted.website ? hosted.website : null,private:false}];
  for (const link of links) {
    if (!link.destination || !["active","archived"].includes(code.status)) continue;
    const verdict = await checkDestination(link.destination, "report", code.id, link.private);
    checkText = verdict.verdict === "unsafe" ? `UNSAFE (${verdict.threats.join(", ")})` : verdict.verdict;
    if (verdict.verdict === "unsafe") {
      const paused = await pauseCode({
        codeId: code.id,
        reason: "link_check",
        actorId: null,
        reportId: report.id,
        threats: verdict.threats,
        note: "Paused automatically: Google confirmed the reported page is unsafe.",
      });
      autoPaused = paused.ok;
      if (autoPaused) {
        await db
          .from("abuse_reports")
          .update({ status: "actioned", handled_at: new Date().toISOString(), resolution_note: "Auto-paused after Google check" })
          .eq("id", report.id);
      }
      if (autoPaused) break;
    }
  }

  await sendEmail(
    adminAlertEmail(),
    fill("adminReportSubject", { slug: code.slug, category: valid.value.category, due: report.due_at.slice(0, 16).replace("T", " ") + " UTC" }),
    fill("adminReportBody", {
      slug: code.slug,
      destination: code.contentType === "url" ? (code.destination ?? "") : `hosted ${code.contentType} page`,
      category: valid.value.category,
      details: valid.value.details ?? "none",
      reporter: valid.value.email ?? "anonymous",
      check: checkText,
      status: autoPaused ? "paused automatically" : code.status,
      adminUrl: `${siteOrigin()}/admin/reports`,
    }),
  );
  return { ok: true, autoPaused };
}

const COLUMNS =
  "id, code_id, slug, category, details, reporter_email, status, due_at, handled_by, handled_at, resolution_note, created_at";

export async function listReports(input: {
  status?: AbuseReport["status"] | "all";
  codeId?: string;
  limit?: number;
}): Promise<AbuseReport[]> {
  let q = serviceSupabase().from("abuse_reports").select(COLUMNS).limit(Math.min(input.limit ?? 100, 200));
  const status = input.status ?? "open";
  if (status !== "all") q = q.eq("status", status);
  if (input.codeId) q = q.eq("code_id", input.codeId);
  // Open reports: the one closest to breaking the 24-hour promise first.
  q = status === "open" ? q.order("due_at", { ascending: true }) : q.order("created_at", { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error(`list reports failed: ${error.message}`);
  return (data ?? []).map(fromRow);
}

export async function countOpenReports(now: Date = new Date()): Promise<{ open: number; overdue: number }> {
  const db = serviceSupabase();
  const [open, overdue] = await Promise.all([
    db.from("abuse_reports").select("id", { count: "exact", head: true }).eq("status", "open"),
    db.from("abuse_reports").select("id", { count: "exact", head: true }).eq("status", "open").lt("due_at", now.toISOString()),
  ]);
  return { open: open.count ?? 0, overdue: overdue.count ?? 0 };
}

/**
 * The admin's decision on a report. "pause" pauses the code and closes every
 * open report on it; "dismiss" closes this report and leaves the code working.
 */
export async function decideReport(input: {
  reportId: string;
  decision: "pause" | "dismiss";
  actorId: string;
  note: string | null;
}): Promise<{ ok: boolean; edgeUpdated?: boolean; error?: string }> {
  const db = serviceSupabase();
  const { data: report } = await db.from("abuse_reports").select(COLUMNS).eq("id", input.reportId).maybeSingle();
  if (!report) return { ok: false, error: "not-found" };
  const handled = { handled_by: input.actorId, handled_at: new Date().toISOString(), resolution_note: input.note };

  if (input.decision === "dismiss") {
    await db.from("abuse_reports").update({ status: "dismissed", ...handled }).eq("id", input.reportId);
    return { ok: true };
  }

  let edgeUpdated: boolean | undefined;
  if (report.code_id) {
    const paused = await pauseCode({
      codeId: report.code_id,
      reason: "report",
      actorId: input.actorId,
      reportId: input.reportId,
      note: input.note,
    });
    // Already paused counts as done: the decision still closes the reports.
    if (!paused.ok && paused.reason === "not-found") return { ok: false, error: "not-found" };
    if (paused.ok) edgeUpdated = paused.edgeUpdated;
    await db.from("abuse_reports").update({ status: "actioned", ...handled }).eq("code_id", report.code_id).eq("status", "open");
  }
  await db.from("abuse_reports").update({ status: "actioned", ...handled }).eq("id", input.reportId);
  return { ok: true, edgeUpdated };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromRow(r: any): AbuseReport {
  return {
    id: r.id,
    codeId: r.code_id,
    slug: r.slug,
    category: r.category,
    details: r.details,
    reporterEmail: r.reporter_email,
    status: r.status,
    dueAt: r.due_at,
    handledBy: r.handled_by,
    handledAt: r.handled_at,
    resolutionNote: r.resolution_note,
    createdAt: r.created_at,
  };
}
