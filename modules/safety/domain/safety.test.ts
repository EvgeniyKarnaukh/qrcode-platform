import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lookupEach,
  type LinkVerdict,
  parseSafeBrowsingResponse,
  parseWebRiskResponse,
  safeBrowsingRequestBody,
  webRiskSearchUrl,
} from "./link-check.ts";
import { hoursUntilDue, slugFromReportedCode, validateReport } from "./report.ts";

test("Web Risk: empty answer is safe, a threat is unsafe", () => {
  assert.deepEqual(parseWebRiskResponse({}), { verdict: "safe" });
  assert.deepEqual(parseWebRiskResponse({ threat: { threatTypes: ["SOCIAL_ENGINEERING"], expireTime: "x" } }), {
    verdict: "unsafe",
    threats: ["SOCIAL_ENGINEERING"],
  });
  assert.equal(parseWebRiskResponse(null).verdict, "error");
});

test("Web Risk request asks for phishing, malware and unwanted software", () => {
  const url = new URL(webRiskSearchUrl("https://a.example/x?y=1", "KEY"));
  assert.equal(url.host, "webrisk.googleapis.com");
  assert.deepEqual(url.searchParams.getAll("threatTypes"), ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"]);
  assert.equal(url.searchParams.get("uri"), "https://a.example/x?y=1");
});

test("Safe Browsing: matches map back to each url", () => {
  const urls = ["https://good.example/", "https://bad.example/"];
  assert.equal(safeBrowsingRequestBody(urls).threatInfo.threatEntries.length, 2);
  const result = parseSafeBrowsingResponse(
    {
      matches: [
        { threatType: "SOCIAL_ENGINEERING", threat: { url: "https://bad.example/" } },
        { threatType: "MALWARE", threat: { url: "https://bad.example/" } },
      ],
    },
    urls,
  );
  assert.deepEqual(result.get("https://good.example/"), { verdict: "safe" });
  assert.deepEqual(result.get("https://bad.example/"), { verdict: "unsafe", threats: ["SOCIAL_ENGINEERING", "MALWARE"] });
  assert.deepEqual(parseSafeBrowsingResponse({}, urls).get("https://bad.example/"), { verdict: "safe" });
});

test("reports accept the sticker link, the old /qr/ link or the code letters", () => {
  assert.equal(slugFromReportedCode("ltqr.net/AB3DEF7"), "ab3def7");
  assert.equal(slugFromReportedCode("https://LTQR.NET/AB3DEF7/"), "ab3def7");
  assert.equal(slugFromReportedCode("https://lifetimeqrcode.com/qr/menu-2026"), "menu-2026");
  assert.equal(slugFromReportedCode("  ab3def7 "), "ab3def7");
  assert.equal(slugFromReportedCode("https://ltqr.net/a/b"), null);
  assert.equal(slugFromReportedCode("https://ltqr.net/"), null);
  assert.equal(slugFromReportedCode(""), null);
});

test("validateReport checks category, details and optional email", () => {
  const base = { code: "ltqr.net/ab3def7", category: "phishing", details: "", email: "" };
  assert.deepEqual(validateReport(base), {
    ok: true,
    value: { slug: "ab3def7", category: "phishing", details: null, email: null },
  });
  assert.deepEqual(validateReport({ ...base, code: "" }), { ok: false, issue: "code-missing" });
  assert.deepEqual(validateReport({ ...base, category: "spam" }), { ok: false, issue: "category" });
  assert.deepEqual(validateReport({ ...base, email: "nope" }), { ok: false, issue: "email-invalid" });
  assert.deepEqual(validateReport({ ...base, details: "x".repeat(2001) }), { ok: false, issue: "details-too-long" });
});

test("hoursUntilDue goes negative after the 24-hour promise", () => {
  const now = new Date("2026-11-30T12:00:00Z");
  assert.equal(hoursUntilDue("2026-11-30T18:00:00Z", now), 6);
  assert.equal(hoursUntilDue("2026-11-30T10:00:00Z", now), -2);
});

/** Answers like Google does for one link, with a little delay so lookups overlap. */
const googleAnswer = async (url: string): Promise<LinkVerdict> => {
  await new Promise((resolve) => setTimeout(resolve, 1));
  if (url.includes("down")) return { verdict: "error", detail: "web-risk 503" };
  return parseWebRiskResponse(url.includes("bad") ? { threat: { threatTypes: ["MALWARE"] } } : {});
};

test("a list gets exactly the verdicts its links get one by one, each link asked once", async () => {
  const urls = Array.from({ length: 200 }, (_, i) => `https://${["ok", "bad", "down"][i % 3]}.example/${i % 150}`);
  let asked = 0;
  const batch = await lookupEach(urls, (u) => (asked++, googleAnswer(u)), { concurrency: 25 });
  assert.equal(asked, new Set(urls).size);
  assert.equal(batch.size, new Set(urls).size);
  for (const url of urls) assert.deepEqual(batch.get(url), await googleAnswer(url), url);
});

test("when time runs out, the links not asked yet count as errors, never as safe", async () => {
  const urls = Array.from({ length: 50 }, (_, i) => `https://ok.example/${i}`);
  const slow = async (url: string) => (await new Promise((resolve) => setTimeout(resolve, 20)), googleAnswer(url));
  const batch = await lookupEach(urls, slow, { concurrency: 5, budgetMs: 30 });
  assert.equal(batch.size, 50);
  assert.deepEqual(batch.get(urls[0]), { verdict: "safe" });
  assert.deepEqual(batch.get(urls[49]), { verdict: "error", detail: "out of time" });
});
