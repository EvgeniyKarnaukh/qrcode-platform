import type { RedirectRecord } from "./record.ts";

export type RedirectDecision =
  | { kind: "redirect"; location: string }
  | { kind: "content"; record: RedirectRecord }
  | { kind: "unavailable"; reason: "blocked" | "refunded" | "disputed" | "no-destination" }
  | { kind: "not-found" };

const STOPPING_STATUSES = new Set(["blocked", "refunded", "disputed"]);

/**
 * The single place that decides what a scan does. Both the Cloudflare Worker
 * and the Next.js fallback route call it, so the promise is enforced once.
 */
export function resolveRedirect(record: RedirectRecord | null): RedirectDecision {
  if (!record) return { kind: "not-found" };

  if (STOPPING_STATUSES.has(record.status)) {
    return { kind: "unavailable", reason: record.status as "blocked" | "refunded" | "disputed" };
  }

  // active and archived both keep working.
  if (record.contentType !== "url") return { kind: "content", record };

  const location = safeHttpUrl(record.destination);
  if (!location) return { kind: "unavailable", reason: "no-destination" };
  return { kind: "redirect", location };
}

function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
