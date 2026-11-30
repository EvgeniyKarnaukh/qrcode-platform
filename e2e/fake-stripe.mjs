// A tiny stand-in for the Stripe API, used only by the end-to-end tests.
// It answers the calls the app makes (prices.list, checkout.sessions.create/retrieve)
// and serves a fake hosted checkout page that "pays" and returns to success_url.
import { createServer } from "node:http";

const PORT = Number(process.env.FAKE_STRIPE_PORT ?? 12111);
const BASE = `http://localhost:${PORT}`;
const sessions = new Map();
let counter = 0;

/** Stripe-style form body (`metadata[code_id]=…`) into a nested object. */
function parseForm(text) {
  const out = {};
  for (const [key, value] of new URLSearchParams(text)) {
    const parts = key.replace(/\]/g, "").split("[");
    let node = out;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) node[part] = value;
      else node = node[part] ??= {};
    });
  }
  return out;
}

const readBody = (req) =>
  new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(data));
  });

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, BASE);
  const path = url.pathname;

  if (req.method === "GET" && path === "/v1/prices") {
    return json(res, 200, {
      object: "list",
      has_more: false,
      url: "/v1/prices",
      data: [{ id: "price_e2e", object: "price", active: true, currency: "eur", unit_amount: 2900, lookup_key: url.searchParams.get("lookup_keys[0]") }],
    });
  }

  if (req.method === "POST" && path === "/v1/checkout/sessions") {
    const form = parseForm(await readBody(req));
    const id = `cs_test_e2e_${++counter}_${Date.now()}`;
    const session = {
      id,
      object: "checkout.session",
      livemode: false,
      mode: form.mode,
      metadata: form.metadata ?? {},
      client_reference_id: form.client_reference_id ?? null,
      customer_email: form.customer_email ?? null,
      customer_details: null,
      payment_status: "unpaid",
      status: "open",
      payment_intent: null,
      amount_total: 2900 * Number(form.line_items?.["0"]?.quantity ?? 1),
      currency: "eur",
      success_url: form.success_url,
      cancel_url: form.cancel_url,
      url: `${BASE}/pay/${id}`,
    };
    sessions.set(id, session);
    return json(res, 200, session);
  }

  const retrieve = /^\/v1\/checkout\/sessions\/([^/]+)$/.exec(path);
  if (req.method === "GET" && retrieve) {
    const session = sessions.get(decodeURIComponent(retrieve[1]));
    if (!session) return json(res, 404, { error: { type: "invalid_request_error", message: "No such checkout.session" } });
    return json(res, 200, session);
  }

  const pay = /^\/pay\/([^/]+)$/.exec(path);
  if (pay) {
    const session = sessions.get(pay[1]);
    if (!session) {
      res.writeHead(404).end("no such session");
      return;
    }
    if (req.method === "POST") {
      const form = parseForm(await readBody(req));
      session.payment_status = "paid";
      session.status = "complete";
      session.payment_intent = `pi_e2e_${counter}_${Date.now()}`;
      session.customer_details = { email: form.email || session.customer_email };
      res.writeHead(303, { Location: session.success_url.replace("{CHECKOUT_SESSION_ID}", session.id) });
      res.end();
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><title>Fake checkout</title><form method="post">
      <input name="email" data-testid="fake-email" value="${session.customer_email ?? ""}">
      <button data-testid="fake-pay">Pay</button></form>`);
    return;
  }

  // Test helper: the session a test just paid, to build webhook events for it.
  if (req.method === "GET" && path === "/__sessions/by-code") {
    const codeId = url.searchParams.get("code_id");
    const session = [...sessions.values()].find((s) => s.metadata.code_id === codeId);
    return session ? json(res, 200, session) : json(res, 404, {});
  }

  json(res, 404, { error: { type: "invalid_request_error", message: `fake-stripe: ${req.method} ${path} not implemented` } });
});

server.listen(PORT, () => console.log(`fake stripe on ${BASE}`));
