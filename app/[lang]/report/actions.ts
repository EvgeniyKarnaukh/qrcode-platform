"use server";

import { headers } from "next/headers";
import { submitReport, type SubmitReportResult } from "@/modules/safety/server";

export type ReportState =
  | { status: "idle" }
  | { status: "done"; autoPaused: boolean }
  | { status: "error"; error: Extract<SubmitReportResult, { ok: false }>["error"]; values: Record<string, string> };

export async function sendReport(_prev: ReportState, form: FormData): Promise<ReportState> {
  const values = {
    code: String(form.get("code") ?? "").slice(0, 300),
    category: String(form.get("category") ?? ""),
    details: String(form.get("details") ?? "").slice(0, 2100),
    email: String(form.get("email") ?? "").slice(0, 300),
  };
  // Hidden field people never fill; simple bots do.
  if (String(form.get("website") ?? "")) return { status: "done", autoPaused: false };

  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  let result: SubmitReportResult;
  try {
    result = await submitReport({ ...values, ip });
  } catch (error) {
    console.error("[report] failed", error);
    result = { ok: false, error: "server" };
  }
  return result.ok ? { status: "done", autoPaused: result.autoPaused } : { status: "error", error: result.error, values };
}
