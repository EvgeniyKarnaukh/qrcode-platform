import "server-only";
import { optionalEnv } from "./env.ts";

/**
 * Tells a human that something needs attention (failed KV sync, drift between
 * Supabase and the edge). Always logs; also emails through Resend when
 * RESEND_API_KEY and OPS_ALERT_EMAIL are set. Never throws.
 */
export async function alertOps(subject: string, text: string): Promise<void> {
  console.error(`[alert] ${subject}\n${text}`);
  const key = optionalEnv("RESEND_API_KEY");
  const to = optionalEnv("OPS_ALERT_EMAIL");
  if (!key || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: optionalEnv("OPS_ALERT_FROM") ?? "Lifetime QR alerts <alerts@lifetimeqrcode.com>",
        to: to.split(",").map((s) => s.trim()),
        subject: `[lifetimeqrcode] ${subject}`,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[alert] email failed: HTTP ${res.status}`);
  } catch (error) {
    console.error("[alert] email failed", error);
  }
}
