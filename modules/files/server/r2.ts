import "server-only";
import { optionalEnv } from "@/modules/core/server";
import { sha256Hex, signedHeaders, type SignInput } from "../domain/sigv4.ts";

/**
 * Cloudflare R2 through its S3 API. Uses the Cloudflare token the redirects already use
 * (it needs "Workers R2 Storage: Edit"): the S3 access key is the token's id and the S3 secret is
 * the SHA-256 of the token (https://developers.cloudflare.com/r2/api/tokens/).
 */
interface R2Config {
  bucket: string;
  endpoint: string;
  accountId: string;
  token: string;
}

function r2Config(): R2Config | null {
  const accountId = optionalEnv("CLOUDFLARE_ACCOUNT_ID");
  const token = optionalEnv("CLOUDFLARE_API_TOKEN");
  const bucket = optionalEnv("R2_BUCKET");
  if (!accountId || !token || !bucket) return null;
  // A bucket with EU jurisdiction has its own address: https://<account>.eu.r2.cloudflarestorage.com
  const endpoint = optionalEnv("R2_ENDPOINT") ?? `https://${accountId}.r2.cloudflarestorage.com`;
  return { bucket, endpoint, accountId, token };
}

/** The bucket in use, or null when R2 is not set up: the database copy then serves every file. */
export const r2Bucket = () => r2Config()?.bucket ?? null;

const keyIds = new Map<string, string>();

async function accessKeyId({ accountId, token }: R2Config, signal: AbortSignal): Promise<string> {
  const known = keyIds.get(token);
  if (known) return known;
  const api = optionalEnv("CLOUDFLARE_API_BASE") ?? "https://api.cloudflare.com/client/v4";
  // A token belongs either to a person or to the account; each kind has its own check.
  for (const path of ["/user/tokens/verify", `/accounts/${accountId}/tokens/verify`]) {
    const res = await fetch(api + path, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal });
    const id = res.ok ? ((await res.json()) as { result?: { id?: string } }).result?.id : undefined;
    if (id) {
      keyIds.set(token, id);
      return id;
    }
  }
  throw new Error("Cloudflare did not recognise CLOUDFLARE_API_TOKEN");
}

async function send(method: SignInput["method"], key: string, signal: AbortSignal, body?: Uint8Array<ArrayBuffer>, type = "image/png"): Promise<Response> {
  const cfg = r2Config();
  if (!cfg) throw new Error("R2 is not set up");
  const url = new URL(`${cfg.endpoint}/${cfg.bucket}/${key}`);
  const headers = signedHeaders({
    method, url, body, region: "auto",
    accessKeyId: await accessKeyId(cfg, signal),
    secretAccessKey: sha256Hex(cfg.token),
    headers: body ? { "content-type": type } : undefined,
  });
  return fetch(url, { method, headers, body, cache: "no-store", signal });
}

/** The file, or null when the bucket does not have it. Throws when R2 cannot answer. */
export async function r2Get(key: string, signal: AbortSignal): Promise<Uint8Array | null> {
  const res = await send("GET", key, signal);
  if (res.ok) return new Uint8Array(await res.arrayBuffer());
  const text = await res.text();
  // A missing bucket is also a 404, but it is an outage, not a missing file.
  if (res.status === 404 && !text.includes("NoSuchBucket")) return null;
  throw new Error(`R2 GET: HTTP ${res.status}`);
}

export async function r2Put(key: string, body: Uint8Array<ArrayBuffer>, signal: AbortSignal, type = "image/png"): Promise<void> {
  const res = await send("PUT", key, signal, body, type);
  if (!res.ok) throw new Error(`R2 PUT: HTTP ${res.status}`);
}

export async function r2Delete(key: string, signal: AbortSignal): Promise<void> {
  const res = await send("DELETE", key, signal);
  if (!res.ok && res.status !== 404) throw new Error(`R2 DELETE: HTTP ${res.status}`);
}

/** For /api/health: "ok" = R2 answers, "database" = R2 fails and the copies serve, "off" = not set up. */
export async function fileStorageHealth(): Promise<"ok" | "database" | "off"> {
  if (!r2Config()) return "off";
  try {
    await r2Get("health", AbortSignal.timeout(3000)); // no such file: a clean "not found" is a good answer
    return "ok";
  } catch (error) {
    console.error("[files] R2 check failed", error);
    return "database";
  }
}
