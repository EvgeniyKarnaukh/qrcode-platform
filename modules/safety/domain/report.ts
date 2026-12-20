/** Abuse reports from people who scanned a code. Pure validation. */

export const REPORT_CATEGORIES = ["phishing", "malware", "scam", "illegal", "other"] as const;
export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const REPORT_DETAILS_MAX = 2000;
/** Every report gets a decision within this time. Shown to reporters and enforced in the admin panel. */
export const REPORT_RESPONSE_HOURS = 24;
/** Reports one network may send per hour; stops floods without blocking real people. */
export const REPORTS_PER_IP_PER_HOUR = 5;

export type ReportIssue = "code-missing" | "code-invalid" | "category" | "details-too-long" | "email-invalid";

export interface ReportInput {
  code: string;
  category: string;
  details: string;
  email: string;
}

export interface ValidReport {
  slug: string;
  category: ReportCategory;
  details: string | null;
  email: string | null;
}

/**
 * Accepts what a person has at hand: the short link from the sticker
 * (ltqr.net/AB3DEF7), the old /qr/ link, or just the code letters.
 */
export function slugFromReportedCode(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  let path = text;
  if (/[./]/.test(text)) {
    try {
      const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
      path = url.pathname;
    } catch {
      return null;
    }
  }
  const parts = path.split("/").filter(Boolean);
  if (parts[0]?.toLowerCase() === "qr") parts.shift();
  if (parts.length !== 1) return null;
  const slug = parts[0].toLowerCase();
  return /^[a-z0-9-]{1,48}$/.test(slug) ? slug : null;
}

export function validateReport(input: ReportInput): { ok: true; value: ValidReport } | { ok: false; issue: ReportIssue } {
  if (!input.code.trim()) return { ok: false, issue: "code-missing" };
  const slug = slugFromReportedCode(input.code);
  if (!slug) return { ok: false, issue: "code-invalid" };
  if (!REPORT_CATEGORIES.includes(input.category as ReportCategory)) return { ok: false, issue: "category" };
  const details = input.details.trim();
  if (details.length > REPORT_DETAILS_MAX) return { ok: false, issue: "details-too-long" };
  const email = input.email.trim();
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { ok: false, issue: "email-invalid" };
  }
  return {
    ok: true,
    value: { slug, category: input.category as ReportCategory, details: details || null, email: email || null },
  };
}

/** Hours left before a report breaks the 24-hour promise; negative when overdue. */
export function hoursUntilDue(dueAt: string, now: Date = new Date()): number {
  return (new Date(dueAt).getTime() - now.getTime()) / 3_600_000;
}
