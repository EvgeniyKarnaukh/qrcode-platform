import { createHash, createHmac } from "node:crypto";

/**
 * AWS Signature Version 4 for single S3 requests, which is how R2 authenticates
 * (https://developers.cloudflare.com/r2/api/s3/api/). Small enough not to need an SDK.
 */
export interface SignInput {
  method: "GET" | "HEAD" | "PUT" | "DELETE";
  url: URL;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  body?: Uint8Array;
  /** Extra headers to sign, lower-case names. */
  headers?: Record<string, string>;
  now?: Date;
}

export const sha256Hex = (data: Uint8Array | string) => createHash("sha256").update(data).digest("hex");
const hmac = (key: Uint8Array | string, data: string) => createHmac("sha256", key).update(data).digest();

/** Headers to send with the request (`host` is signed but set by fetch itself). */
export function signedHeaders(input: SignInput): Record<string, string> {
  const { method, url, region, accessKeyId, secretAccessKey } = input;
  const timestamp = (input.now ?? new Date()).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = timestamp.slice(0, 8);
  const payloadHash = sha256Hex(input.body ?? "");
  const headers: Record<string, string> = {
    ...input.headers,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": timestamp,
  };

  const all: Record<string, string> = { ...headers, host: url.host };
  const names = Object.keys(all).sort();
  const signed = names.join(";");
  const canonical = [
    method,
    url.pathname,
    "", // our requests have no query
    ...names.map((name) => `${name}:${all[name].trim()}`),
    "",
    signed,
    payloadHash,
  ].join("\n");

  const scope = `${day}/${region}/s3/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", timestamp, scope, sha256Hex(canonical)].join("\n");
  const key = hmac(hmac(hmac(hmac(`AWS4${secretAccessKey}`, day), region), "s3"), "aws4_request");
  const signature = createHmac("sha256", key).update(toSign).digest("hex");
  return {
    ...headers,
    authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signed}, Signature=${signature}`,
  };
}
