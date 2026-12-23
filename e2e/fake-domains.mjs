/**
 * Stands in for public DNS, Cloudflare for SaaS and the customer's domain in e2e tests (ADR 0015).
 * POST /__set {"hostname","cname","answers"} says what the outside world looks like.
 */
import { createServer } from "node:http";

const world = new Map();
const hostnames = new Map();

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  let text = "";
  for await (const chunk of req) text += chunk;
  const send = (body, status = 200) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  const cf = (result) => send({ success: true, errors: [], result });

  if (url.pathname === "/health") return send({ ok: true });
  if (url.pathname === "/__set") {
    const { hostname, ...facts } = JSON.parse(text);
    world.set(hostname, { ...world.get(hostname), ...facts });
    return send({ ok: true });
  }
  if (url.pathname === "/__hostnames") return send([...hostnames.values()]);
  if (url.pathname === "/dns-query") {
    const name = url.searchParams.get("name");
    const cname = world.get(name)?.cname;
    return send(cname ? { Status: 0, Answer: [{ name: `${name}.`, type: 5, data: `${cname}.` }] } : { Status: 3 });
  }
  if (url.pathname.startsWith("/probe/")) {
    return world.get(url.pathname.slice("/probe/".length))?.answers ? send({ ok: true, reconciledAt: null }) : send({ ok: false }, 503);
  }
  // The logo storage reads its key id here; the files themselves are in fake-r2.mjs.
  if (url.pathname === "/client/v4/user/tokens/verify") return cf({ id: "e2e-key-id" });
  if (url.pathname === "/client/v4/zones") return cf([{ id: "zone1" }]);
  const base = "/client/v4/zones/zone1/custom_hostnames";
  if (url.pathname === base && req.method === "GET") return cf([...hostnames.values()].filter((h) => h.hostname === url.searchParams.get("hostname")));
  if (url.pathname === base && req.method === "POST") {
    const { hostname } = JSON.parse(text);
    const row = { id: `cf-${hostname}`, hostname };
    hostnames.set(row.id, row);
    return cf(row);
  }
  if (url.pathname.startsWith(`${base}/`) && req.method === "DELETE") {
    hostnames.delete(decodeURIComponent(url.pathname.slice(base.length + 1)));
    return cf({});
  }
  send({ success: false, errors: [{ code: 404, message: "not faked" }] }, 404);
}).listen(12113);
