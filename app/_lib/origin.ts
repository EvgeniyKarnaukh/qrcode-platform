import "server-only";
import { headers } from "next/headers";

/** The origin the visitor used (preview URL, vercel.app or lifetimeqrcode.com). */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Only same-site paths, so a sign-in link cannot send people elsewhere. */
export function safeNextPath(value: unknown, fallback = "/dashboard"): string {
  return typeof value === "string" && /^\/(?!\/)[\w\-/?=&.%]*$/.test(value) ? value : fallback;
}
