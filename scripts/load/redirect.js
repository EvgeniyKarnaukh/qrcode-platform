// k6 load test for the staging redirect Worker (L-11). Run from Actions → "Load test (staging)".
// Free Workers plan: 100,000 requests a day for the whole Cloudflare account, shared with
// ltqr.net. So the default run is capped at 5,000 requests. Raise LOAD_REQUESTS only after
// the account is on Workers Paid.
import http from "k6/http";
import { check } from "k6";

const BASE = __ENV.BASE_URL;
const SLUG = __ENV.LOAD_TEST_SLUG || "";
// Hard cap until Workers Paid: the free daily quota is shared with ltqr.net.
const MAX_REQUESTS = 5000;
const asked = Math.floor(Number(__ENV.LOAD_REQUESTS));
const TOTAL = Number.isFinite(asked) ? Math.min(Math.max(asked, 50), MAX_REQUESTS) : MAX_REQUESTS;

export const options = {
  scenarios: {
    burst: { executor: "shared-iterations", vus: 50, iterations: TOTAL, maxDuration: "5m" },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<300"],
  },
};

// "monitor" in the user agent marks it as a bot, so no scan is counted or queued.
export default function redirectRequest() {
  // A real slug in staging KV exercises the 302 path; without one, the edge health check
  // still reads KV on every request.
  const path = SLUG ? `/qr/${SLUG}` : "/__health";
  const res = http.get(`${BASE}${path}`, { redirects: 0, headers: { "User-Agent": "ltqr-load-test monitor (k6)" } });
  check(res, { "status ok": (r) => (SLUG ? r.status === 302 : r.status === 200) });
}
