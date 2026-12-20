import "server-only";
import { optionalEnv } from "@/modules/core/server";

export interface EmailAttachment {
  filename: string;
  /** File content; sent base64-encoded. */
  content: Buffer | string;
  contentType?: string;
  /** Set for pictures shown inside the email: reference them as `cid:<contentId>`. */
  contentId?: string;
}

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Extra headers, such as List-Unsubscribe for the weekly digest. */
  headers?: Record<string, string>;
  attachments?: EmailAttachment[];
  /** Same key = same email: Resend drops a repeat within 24 hours. */
  idempotencyKey?: string;
  tags?: Record<string, string>;
}

export type SendResult = { state: "sent"; id: string } | { state: "skipped"; reason: string };

const DEFAULT_FROM = "Lifetime QR Code <noreply@lifetimeqrcode.com>";

/** True when this deployment can send email (RESEND_API_KEY is set). */
export const isEmailConfigured = () => Boolean(optionalEnv("RESEND_API_KEY"));

/**
 * Sends one transactional email through Resend's HTTP API (no SDK needed).
 * Without RESEND_API_KEY (local dev, some previews) it logs and skips, so a
 * missing key never blocks a payment. A rejected send throws, so callers can retry.
 */
export async function sendEmail(email: OutgoingEmail): Promise<SendResult> {
  const apiKey = optionalEnv("RESEND_API_KEY");
  if (!apiKey) {
    console.warn(`[email] RESEND_API_KEY not set, not sending "${email.subject}"`);
    return { state: "skipped", reason: "not-configured" };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(email.idempotencyKey ? { "Idempotency-Key": email.idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: optionalEnv("EMAIL_FROM") ?? DEFAULT_FROM,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      reply_to: email.replyTo ? [email.replyTo] : undefined,
      headers: email.headers,
      attachments: email.attachments?.map((file) => ({
        filename: file.filename,
        content: Buffer.isBuffer(file.content) ? file.content.toString("base64") : Buffer.from(file.content).toString("base64"),
        content_type: file.contentType,
        content_id: file.contentId,
      })),
      tags: email.tags
        ? Object.entries(email.tags).map(([name, value]) => ({ name, value: value.replace(/[^\w-]/g, "_") }))
        : undefined,
    }),
    // One hanging call must not stall a batch (weekly digest) or a payment page.
    signal: AbortSignal.timeout(10_000),
  });

  const body = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!response.ok || !body.id) {
    throw new Error(`email send failed (${response.status}): ${body.message ?? "unknown error"}`);
  }
  return { state: "sent", id: body.id };
}
