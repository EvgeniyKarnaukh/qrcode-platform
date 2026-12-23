import "server-only";
import { optionalEnv } from "@/modules/core/server";
import en from "@/messages/emails-safety/en";
import emails from "@/messages/emails-safety";
import { getUserLanguage } from "@/modules/auth/server";

type EmailKey = keyof typeof en;
type SafetyTexts = Record<EmailKey, string>;

/** `{name}` placeholders; values are plain text (emails are sent as text, not HTML). English is for our own alerts. */
export function fill(key: EmailKey, values: Record<string, string | number>, texts: SafetyTexts = en): string {
  return texts[key].replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
}

/** Texts in the owner's language. A failed lookup must not stop the notice, so it falls back to English. */
export async function ownerTexts(ownerId: string | null): Promise<SafetyTexts> {
  if (!ownerId) return en;
  try {
    return await emails.load(await getUserLanguage(ownerId));
  } catch (error) {
    console.error("[safety] owner language unknown, using English", error);
    return en;
  }
}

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
