/** Code samples on the API docs page. Code, not prose: not translated. */
export const SAMPLES = {
  auth: `curl https://lifetimeqrcode.com/api/v1/account \\
  -H "Authorization: Bearer ltqr_sk_…"`,
  create: `curl https://lifetimeqrcode.com/api/v1/codes \\
  -H "Authorization: Bearer ltqr_sk_…" \\
  -H "Content-Type: application/json" \\
  -d '{"destination":"https://example.com/menu","name":"Table menu"}'`,
  update: `curl -X PATCH https://lifetimeqrcode.com/api/v1/codes/<id> \\
  -H "Authorization: Bearer ltqr_sk_…" \\
  -H "Content-Type: application/json" \\
  -d '{"destination":"https://example.com/winter-menu"}'`,
  verify: `import { createHmac, timingSafeEqual } from "node:crypto";

export function verify(rawBody, header, secret) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return false;
  const expected = createHmac("sha256", secret).update(\`\${parts.t}.\${rawBody}\`).digest("hex");
  return parts.v1?.length === expected.length &&
    timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected));
}`,
} as const;
