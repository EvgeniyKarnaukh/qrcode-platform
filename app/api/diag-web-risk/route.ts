import { connection } from "next/server";
import { optionalEnv } from "@/modules/core/server";
import { webRiskSearchUrl } from "@/modules/safety/domain/link-check";

/** Throwaway, preview only, never merged: why does Google refuse the link check? Never returns the key. */
export async function GET() {
  await connection();
  if (process.env.VERCEL_ENV !== "preview") return new Response("Not found", { status: 404 });
  const key = optionalEnv("WEB_RISK_API_KEY");
  if (!key) return Response.json({ configured: false });
  try {
    const res = await fetch(webRiskSearchUrl("https://example.com/", key), { cache: "no-store", signal: AbortSignal.timeout(8000) });
    const text = (await res.text()).replaceAll(key, "[key]").replaceAll(encodeURIComponent(key), "[key]");
    return Response.json({ configured: true, keyLooksRight: /^AIza[\w-]{35}$/.test(key), status: res.status, answer: text.slice(0, 2000) });
  } catch (error) {
    return Response.json({ configured: true, failed: error instanceof Error ? error.name : "unknown" });
  }
}
