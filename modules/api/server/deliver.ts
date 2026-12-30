import "server-only";
import {createHmac} from "node:crypto";
import {signatureHeader,signedPayload} from "../domain/api.ts";

/** Signs and posts one event. Never follows redirects; 10 s timeout; 2xx = delivered. */
export async function deliver(endpoint: { url: string; secret: string }, event: object, extraHeaders: Record<string, string> = {}, transport: typeof fetch = fetch): Promise<number> {
  const body = JSON.stringify(event);
  const timestamp = Math.floor(Date.now() / 1000);
  const mac = createHmac("sha256", endpoint.secret).update(signedPayload(timestamp, body)).digest("hex");
  try {
    const response = await transport(endpoint.url, {
      method: "POST",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "LifetimeQRCode-Webhooks/1",
        "Ltqr-Signature": signatureHeader(timestamp, mac),
        ...extraHeaders,
      },
      body,
    });
    return response.status;
  } catch {
    return 0;
  }
}
