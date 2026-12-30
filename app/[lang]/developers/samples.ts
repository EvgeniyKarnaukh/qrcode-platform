import { requestEvent } from "@/modules/connections";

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
  requestCreated: 'Idempotency-Key: 00000000-0000-4000-8000-000000000001\n\n'+JSON.stringify(requestEvent({id:"00000000-0000-4000-8000-000000000001",created_at:"2026-12-30T00:00:00Z",page_name:"Example",code_name:"Example",slug:"EXAMPLE",name:"Example",contact:"visitor@example.com",contact_kind:"email",message:"Hello",preferred_date:null}),null,2),
} as const;
