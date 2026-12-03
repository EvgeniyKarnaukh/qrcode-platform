import "server-only";
import { optionalEnv } from "@/modules/core/server";
import emails from "@/messages/emails-safety/en";

type EmailKey = keyof typeof emails;

/** `{name}` placeholders; values are plain text (emails are sent as text, not HTML). */
export function fill(key: EmailKey, values: Record<string, string | number>): string {
  return emails[key].replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
}

export const emailText = (key: EmailKey) => emails[key];

/**
 * Sends a plain-text email through Resend. Without RESEND_API_KEY (previews)
 * it only logs, so nothing is ever sent from a preview by accident.
 */
export async function sendEmail(to: string | null | undefined, subject: string, text: string): Promise<boolean> {
  if (!to) return false;
  const key = optionalEnv("RESEND_API_KEY");
  const from = optionalEnv("SAFETY_MAIL_FROM") ?? "Lifetime QR Code <safety@lifetimeqrcode.com>";
  if (!key) {
    console.info(`[safety] email not sent (RESEND_API_KEY missing): ${subject}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error(`[safety] email failed: ${res.status}`);
    return res.ok;
  } catch (error) {
    console.error("[safety] email failed", error);
    return false;
  }
}

/** Where admin alerts go: SAFETY_ALERT_EMAIL. */
export const adminAlertEmail = () => optionalEnv("SAFETY_ALERT_EMAIL") ?? null;

/** Public site origin for links in emails. */
export const siteOrigin = () => optionalEnv("SITE_URL") ?? "https://lifetimeqrcode.com";
