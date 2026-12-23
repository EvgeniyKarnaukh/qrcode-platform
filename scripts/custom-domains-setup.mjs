/**
 * One-time Cloudflare setup for customers' own domains (ADR 0015); safe to run again.
 * In the ltqr.net zone it makes sure that
 *   customers.ltqr.net and *.customers.ltqr.net exist (customers' CNAME records point there),
 *   the route for every host sends customers' domains to the redirect Worker, and
 *   customers.ltqr.net is the fallback origin of Cloudflare for SaaS.
 * The Worker answers, so the records have no real server. It passes other names in the zone on.
 * Needs: Cloudflare for SaaS enabled on the zone, and a token with DNS edit, Zone read,
 * Workers Routes edit, and SSL and Certificates edit.
 */
const API = "https://api.cloudflare.com/client/v4";
const ZONE = "ltqr.net";
const TARGET = `customers.${ZONE}`;
const ROUTE = "*/*";
const WORKER = "qrcode-redirect";
const token = process.env.CLOUDFLARE_API_TOKEN;

async function call(what, path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.json().catch(() => null);
  if (!body?.success) {
    throw new Error(`${what}: HTTP ${res.status} ${body?.errors?.map((e) => `${e.code} ${e.message}`).join("; ") ?? ""}`);
  }
  return body.result;
}

try {
  if (!token) throw new Error("CLOUDFLARE_API_TOKEN is not set");
  const [zone] = await call("Read zone (token needs Zone → Zone → Read)", `/zones?name=${ZONE}`);
  if (!zone) throw new Error(`Zone ${ZONE} is not visible to this token (needs Zone → Zone → Read)`);
  for (const name of [TARGET, `*.${TARGET}`]) {
    const found = await call("Read DNS", `/zones/${zone.id}/dns_records?name=${encodeURIComponent(name)}`);
    if (found.length) {
      console.log(`${name}: exists`);
      continue;
    }
    // 100:: is Cloudflare's address for "no server behind this": the Worker answers.
    await call(`Create DNS ${name}`, `/zones/${zone.id}/dns_records`, {
      method: "POST",
      body: JSON.stringify({ type: "AAAA", name, content: "100::", proxied: true, comment: "Customers' own domains (ADR 0015)" }),
    });
    console.log(`${name}: created`);
  }
  const routes = await call("Read routes (needs Workers Routes → Edit)", `/zones/${zone.id}/workers/routes`);
  const route = routes.find((r) => r.pattern === ROUTE);
  if (route && route.script !== WORKER) throw new Error(`Route ${ROUTE} already belongs to ${route.script ?? "no Worker"}`);
  if (!route) {
    await call("Create route (needs Workers Routes → Edit)", `/zones/${zone.id}/workers/routes`, {
      method: "POST",
      body: JSON.stringify({ pattern: ROUTE, script: WORKER }),
    });
  }
  console.log(`Route ${ROUTE}: ${route ? "exists" : "created"}`);
  const saas = "Set fallback origin (needs Cloudflare for SaaS enabled and SSL and Certificates → Edit)";
  const origin = await call(saas, `/zones/${zone.id}/custom_hostnames/fallback_origin`, {
    method: "PUT",
    body: JSON.stringify({ origin: TARGET }),
  });
  console.log(`Fallback origin ${origin.origin}: ${origin.status}`);
} catch (error) {
  console.log(`::warning::Own domains are not ready: ${error.message}`);
  process.exit(1);
}
