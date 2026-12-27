"use server";

import { headers } from "next/headers";
import { isCancelContract, parseStatement, type StatementIssue } from "@/modules/billing";
import { requestCancellation } from "@/modules/billing/server";
import { actionLocale } from "@/app/_lib/action-locale";
import { cancelledAt } from "@/app/_lib/cancelled-at";
import { requestOrigin } from "@/app/_lib/origin";

export type RequestValues = { name: string; email: string; contract: string; receipt: string };
export type RequestState =
  | { step: "form"; values: RequestValues; error?: StatementIssue | "rate-limited" | "failed" }
  | { step: "check"; values: RequestValues }
  | { step: "done"; email: string; when: string };

/** One action for the three screens, so the form also works before its JavaScript has loaded. */
export async function sendCancellation(_prev: RequestState, form: FormData): Promise<RequestState> {
  const get = (name: string, max: number) => String(form.get(name) ?? "").slice(0, max);
  const values = { name: get("name", 300), email: get("email", 300), contract: get("contract", 20), receipt: get("receipt", 60) };
  const intent = get("intent", 10);
  if (intent === "back") return { step: "form", values };

  const locale = await actionLocale();
  // Hidden field people never fill; simple bots do.
  if (get("website", 10)) return { step: "done", email: "", when: cancelledAt(locale, new Date().toISOString()) };
  const statement = parseStatement(values);
  if (!statement.ok) return { step: "form", values, error: statement.issue };
  if (!isCancelContract(values.contract)) return { step: "form", values, error: "contract" };
  if (intent !== "confirm") return { step: "check", values: { ...values, ...statement.value } };

  try {
    const h = await headers();
    const result = await requestCancellation({
      statement: statement.value,
      contract: values.contract,
      receiptNumber: values.receipt,
      locale,
      ip: h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      siteOrigin: await requestOrigin(),
    });
    if (!result.ok) return { step: "form", values, error: result.reason };
    return { step: "done", email: result.emailSent ? statement.value.email : "", when: cancelledAt(locale, result.submittedAt) };
  } catch (error) {
    console.error("[cancel] request failed", error);
    return { step: "form", values, error: "failed" };
  }
}
