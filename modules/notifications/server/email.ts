import "server-only";
import { optionalEnv } from "@/modules/core/server";

export interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  /** Stops a retried request from sending the same email twice (Resend keeps it 24 h). */
  idempotencyKey?: string;
}

export type SendResult = { ok: true; id: string } | { ok: false; reason: "not-configured" | "failed"; detail?: string };

const DEFAULT_FROM = "Lifetime QR Code <noreply@lifetimeqrcode.com>";

export const isEmailConfigured = () => Boolean(optionalEnv("RESEND_API_KEY"));

/** Sends one email through Resend. Needs RESEND_API_KEY; EMAIL_FROM overrides the sender. */
export async function sendEmail(email: Email): Promise<SendResult> {
  const key = optionalEnv("RESEND_API_KEY");
  if (!key) return { ok: false, reason: "not-configured" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(email.idempotencyKey ? { "Idempotency-Key": email.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from: optionalEnv("EMAIL_FROM") ?? DEFAULT_FROM,
        to: [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: email.headers,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return { ok: false, reason: "failed", detail: `${res.status} ${await res.text()}`.slice(0, 300) };
    const body = (await res.json()) as { id?: string };
    return { ok: true, id: body.id ?? "" };
  } catch (error) {
    return { ok: false, reason: "failed", detail: String(error).slice(0, 300) };
  }
}

/** Escapes text for HTML email bodies. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
