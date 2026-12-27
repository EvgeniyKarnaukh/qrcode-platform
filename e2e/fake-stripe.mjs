// A tiny stand-in for the Stripe API, used only by the end-to-end tests.
// It answers the calls the app makes (prices.list, checkout.sessions.create/retrieve)
// and serves a fake hosted checkout page that "pays" and returns to success_url.
import { createServer } from "node:http";

const PORT = Number(process.env.FAKE_STRIPE_PORT ?? 12111);
const BASE = `http://localhost:${PORT}`;
const sessions = new Map();
const subscriptions = new Map();
const customers = new Map();
const prices = new Map();
const portals = new Map();
const invoices = new Map();
const missing = (message) => ({ error: { type: "invalid_request_error", code: "resource_missing", message } });
/** Refunds and disputes per payment intent, set by /__payments. */
const payments = new Map();
const refunds = [];
const emails = [];
const priceAmounts = {
  ltqr_permanent_single_eur: 2900, ltqr_pack_10_eur: 19900, ltqr_pack_50_eur: 69000,
  ltqr_business_monthly_eur: 2900, ltqr_business_yearly_eur: 29000,
  ltqr_agency_monthly_eur: 9900, ltqr_agency_yearly_eur: 99000,
};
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

  // Test-only capture of branded transactional email, from the app's local preload.
  if (req.method === "POST" && path === "/__emails") {
    const email = JSON.parse(await readBody(req));
    if (!Array.isArray(email.to) || email.to.some(to => !String(to).endsWith("@example.com"))) {
      return json(res, 400, { message: "Only local test recipients are allowed" });
    }
    const id = `email_e2e_${++counter}`;
    emails.push({ ...email, id });
    return json(res, 200, { id });
  }
  if (req.method === "GET" && path === "/__emails/latest") {
    const email = emails.findLast(row => row.to.includes(url.searchParams.get("to")) &&
      row.tags?.some(tag => ["kind", "type"].includes(tag.name) && tag.value === url.searchParams.get("kind")));
    return json(res, email ? 200 : 404, email ?? {});
  }

  if (req.method === "GET" && path === "/v1/prices") {
    const lookupKey = url.searchParams.get("lookup_keys[0]");
    const price = { id: `price_e2e_${lookupKey ?? "default"}`, object: "price", active: true, currency: "eur", unit_amount: priceAmounts[lookupKey] ?? 2900, lookup_key: lookupKey };
    prices.set(price.id, price);
    return json(res, 200, { object: "list", has_more: false, url: "/v1/prices", data: [price] });
  }

  if (req.method === "POST" && path === "/v1/checkout/sessions") {
    const form = parseForm(await readBody(req));
    const id = `cs_test_e2e_${++counter}_${Date.now()}`;
    const price = prices.get(form.line_items?.["0"]?.price);
    // All checkout modes use the selected price, including one-time packs.
    const session = {
      id,
      object: "checkout.session",
      livemode: false,
      mode: form.mode,
      locale: form.locale ?? null,
      metadata: form.metadata ?? {},
      client_reference_id: form.client_reference_id ?? null,
      customer_email: form.customer_email ?? null,
      customer_details: null,
      payment_status: "unpaid",
      status: "open",
      payment_intent: null,
      amount_total: (price?.unit_amount ?? 0) * Number(form.line_items?.["0"]?.quantity ?? 1),
      ...(form.mode === "subscription" ? { test_price: price, test_subscription_metadata: form.subscription_data?.metadata ?? {}, customer: form.customer ?? null, subscription: null } : {}),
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
    if (!session) return json(res, 404, missing("No such checkout.session"));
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
      payments.set(session.payment_intent, { refunded: false, disputes: [] });
      session.customer_details = { email: form.email || session.customer_email };
      if (session.mode === "subscription" && !session.subscription) {
        const id = `sub_e2e_${session.id}`;
        const customer = session.customer ?? `cus_e2e_${session.id}`;
        const start = Math.floor(Date.now() / 1000);
        const end = new Date(start * 1000);
        end.setUTCMonth(end.getUTCMonth() + (session.metadata.period === "yearly" ? 12 : 1));
        customers.set(customer, { id: customer, object: "customer", email: session.customer_details.email });
        subscriptions.set(id, {
          id, object: "subscription", livemode: false, customer, currency: "eur",
          status: "active", cancel_at_period_end: false, cancel_at: null,
          canceled_at: null, ended_at: null, metadata: session.test_subscription_metadata,
          items: { object: "list", data: [{ price: session.test_price, current_period_start: start, current_period_end: Math.floor(end.getTime() / 1000) }] },
        });
        session.customer = customer;
        session.subscription = id;
      }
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

  const intent = /^\/v1\/payment_intents\/([^/]+)$/.exec(path);
  if (req.method === "GET" && intent) {
    const payment = payments.get(intent[1]);
    if (!payment) return json(res, 404, missing("No such payment_intent"));
    return json(res, 200, { id: intent[1], object: "payment_intent", latest_charge: { object: "charge", refunded: payment.refunded } });
  }
  if (req.method === "GET" && path === "/v1/disputes") {
    const { disputes = [] } = payments.get(url.searchParams.get("payment_intent")) ?? {};
    return json(res, 200, { object: "list", has_more: false, url: path, data: disputes.map((status) => ({ object: "dispute", status })) });
  }
  // Test helper: what happened to a payment at Stripe, as the bank or the dashboard would do it.
  if (req.method === "POST" && path === "/__payments") {
    const { id, ...change } = JSON.parse(await readBody(req));
    // A payment the test put straight into the database is not known here yet.
    if (!payments.has(id)) payments.set(id, { refunded: false, disputes: [] });
    return json(res, 200, Object.assign(payments.get(id), change));
  }

  const subscription = /^\/v1\/subscriptions\/([^/]+)$/.exec(path);
  if (req.method === "GET" && subscription) {
    const sub = subscriptions.get(decodeURIComponent(subscription[1]));
    return json(res, sub ? 200 : 404, sub ?? missing("No such subscription"));
  }
  // Ending a plan with its period, or keeping it after all.
  if (req.method === "POST" && subscription) {
    const sub = subscriptions.get(decodeURIComponent(subscription[1]));
    if (!sub) return json(res, 404, missing("No such subscription"));
    const form = parseForm(await readBody(req));
    if (form.cancel_at_period_end !== undefined) sub.cancel_at_period_end = form.cancel_at_period_end === "true";
    return json(res, 200, sub);
  }
  if (req.method === "DELETE" && subscription) {
    const sub = subscriptions.get(decodeURIComponent(subscription[1]));
    if (!sub) return json(res, 404, missing("No such subscription"));
    const now = Math.floor(Date.now() / 1000);
    return json(res, 200, Object.assign(sub, { status: "canceled", canceled_at: now, ended_at: now }));
  }
  if (req.method === "GET" && path === "/v1/refunds") {
    const data = refunds.filter((refund) => refund.payment_intent === url.searchParams.get("payment_intent"));
    return json(res, 200, { object: "list", has_more: false, url: path, data });
  }
  if (req.method === "POST" && path === "/v1/refunds") {
    const form = parseForm(await readBody(req));
    const refund = { id: `re_e2e_${++counter}`, object: "refund", status: "succeeded", payment_intent: form.payment_intent, amount: Number(form.amount), metadata: form.metadata ?? {} };
    refunds.push(refund);
    return json(res, 200, refund);
  }
  const customer = /^\/v1\/customers\/([^/]+)$/.exec(path);
  if (req.method === "GET" && customer) {
    const row = customers.get(decodeURIComponent(customer[1]));
    return json(res, row ? 200 : 404, row ?? missing("No such customer"));
  }
  if (req.method === "POST" && path === "/v1/billing_portal/sessions") {
    const form = parseForm(await readBody(req));
    if (!customers.has(form.customer)) return json(res, 404, { error: { type: "invalid_request_error", message: "No such customer" } });
    const id = `bps_e2e_${++counter}`;
    const portal = { id, object: "billing_portal.session", customer: form.customer, return_url: form.return_url, url: `${BASE}/portal/${id}` };
    portals.set(id, portal);
    return json(res, 200, portal);
  }
  const portal = /^\/portal\/([^/]+)$/.exec(path);
  if (req.method === "GET" && portal && portals.has(portal[1])) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end('<!doctype html><title>Fake billing portal</title><p data-testid="fake-portal">Manage subscription</p>');
    return;
  }
  // Inspect the exact metadata and paths sent to the fake, never the real Stripe API.
  if (req.method === "GET" && path === "/__sessions/by-id") {
    const session = sessions.get(url.searchParams.get("id"));
    return json(res, session ? 200 : 404, session ?? {});
  }

  // Test helper: turn an unpaid session into one sold through Managed Payments, with Link's invoice.
  if (req.method === "POST" && path === "/__sessions/managed") {
    const session = sessions.get(url.searchParams.get("id"));
    if (!session) return json(res, 404, {});
    session.managed_payments = { enabled: true };
    session.invoice = `in_e2e_${++counter}`;
    invoices.set(session.invoice, { id: session.invoice, object: "invoice", hosted_invoice_url: `${BASE}/invoice/${session.invoice}` });
    return json(res, 200, session);
  }
  // Test helper: the invoice of a plan payment. Stripe is the issuer when Link sold it.
  if (req.method === "POST" && path === "/__invoices") {
    const { id, issuer } = JSON.parse(await readBody(req));
    invoices.set(id, { id, object: "invoice", status: "paid", issuer: { type: issuer }, hosted_invoice_url: `${BASE}/invoice/${id}` });
    return json(res, 200, invoices.get(id));
  }
  // Test helper: a data deletion request made to Link. The plan is gone and so is the customer.
  if (req.method === "POST" && path === "/__customers/erase") {
    const email = url.searchParams.get("email");
    const erased = [];
    for (const [id, row] of customers) {
      if (row.email !== email) continue;
      customers.delete(id);
      for (const [subId, sub] of subscriptions) if (sub.customer === id) { subscriptions.delete(subId); erased.push(subId); }
    }
    return json(res, 200, { subscriptions: erased });
  }
  const invoice = /^\/v1\/invoices\/([^/]+)$/.exec(path);
  if (req.method === "GET" && invoice) {
    const row = invoices.get(decodeURIComponent(invoice[1]));
    return json(res, row ? 200 : 404, row ?? missing("No such invoice"));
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
