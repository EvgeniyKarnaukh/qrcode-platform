import "server-only";
import { optionalEnv } from "@/modules/core/server";
import { cnamePointsTo } from "../domain/domain.ts";
import { testBase, zoneName } from "./config.ts";

/** Cloudflare for SaaS: custom hostnames in the ltqr.net zone, plus the two outside checks. */

const TIMEOUT = 8000;
let zoneId: string | undefined;

interface CfAnswer<T> {
  success: boolean;
  result: T;
  errors?: { code: number; message: string }[];
}

async function cf<T>(path: string, init: RequestInit = {}): Promise<{ status: number; body: CfAnswer<T> | null }> {
  const token = optionalEnv("CLOUDFLARE_API_TOKEN");
  if (!token) throw new Error("CLOUDFLARE_API_TOKEN is not set");
  const api = optionalEnv("CLOUDFLARE_API_BASE") ?? "https://api.cloudflare.com/client/v4";
  const res = await fetch(`${api}${path}`, {
    ...init,
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(TIMEOUT),
  });
  return { status: res.status, body: (await res.json().catch(() => null)) as CfAnswer<T> | null };
}

const reason = (answer: { status: number; body: CfAnswer<unknown> | null }) =>
  `HTTP ${answer.status} ${answer.body?.errors?.map((e) => `${e.code} ${e.message}`).join("; ") ?? ""}`.trim();

async function zone(): Promise<string> {
  if (zoneId) return zoneId;
  const answer = await cf<{ id: string }[]>(`/zones?name=${encodeURIComponent(zoneName())}`);
  const id = answer.body?.success ? answer.body.result[0]?.id : undefined;
  if (!id) throw new Error(`Cloudflare zone ${zoneName()} not readable: ${reason(answer)}`);
  zoneId = id;
  return id;
}

interface CustomHostname {
  id: string;
  hostname: string;
}

export async function findHostname(hostname: string): Promise<string | null> {
  const answer = await cf<CustomHostname[]>(`/zones/${await zone()}/custom_hostnames?hostname=${encodeURIComponent(hostname)}`);
  if (!answer.body?.success) throw new Error(`find custom hostname failed: ${reason(answer)}`);
  return answer.body.result.find((h) => h.hostname === hostname)?.id ?? null;
}

/** Asks Cloudflare to accept the hostname and issue its certificate. Safe to call again. */
export async function createCustomHostname(hostname: string): Promise<string> {
  const existing = await findHostname(hostname);
  if (existing) return existing;
  const answer = await cf<CustomHostname>(`/zones/${await zone()}/custom_hostnames`, {
    method: "POST",
    body: JSON.stringify({ hostname, ssl: { method: "http", type: "dv", settings: { min_tls_version: "1.2" } } }),
  });
  if (!answer.body?.success) throw new Error(`create custom hostname failed: ${reason(answer)}`);
  return answer.body.result.id;
}

export async function deleteCustomHostname(id: string): Promise<void> {
  const answer = await cf(`/zones/${await zone()}/custom_hostnames/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (answer.status !== 404 && (answer.status < 200 || answer.status >= 300)) {
    throw new Error(`delete custom hostname failed: ${reason(answer)}`);
  }
}

/** Does the public DNS show the customer's record? null = DNS did not answer, so we do not know. */
export async function hasCname(hostname: string, target: string): Promise<boolean | null> {
  const base = testBase() ?? "https://cloudflare-dns.com";
  try {
    const res = await fetch(`${base}/dns-query?name=${encodeURIComponent(hostname)}&type=CNAME`, {
      headers: { Accept: "application/dns-json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    return res.ok ? cnamePointsTo(await res.json(), hostname, target) : null;
  } catch {
    return null;
  }
}

/** The real test: does an HTTPS request to the domain, certificate included, reach our Worker? */
export async function domainAnswers(hostname: string): Promise<boolean> {
  const test = testBase();
  try {
    const res = await fetch(test ? `${test}/probe/${hostname}` : `https://${hostname}/__health`, {
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const body = (await res.json()) as { ok?: unknown; reconciledAt?: unknown };
    return res.ok && body.ok === true && "reconciledAt" in body;
  } catch {
    return false;
  }
}
