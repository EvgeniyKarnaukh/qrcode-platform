import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDigest, lastFullWeek, weekChange } from "./digest.ts";
import { deviceFromUserAgent, isBot, normalizeCountry, osFromUserAgent, parseScanEvent, scanEventFrom } from "./scan.ts";
import { parsePeriod, percent, periodStart, summarize, type DailyCount } from "./stats.ts";

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  pixel: "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  galaxyTab: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
};
const CODE = "6f1c2a8e-3b4d-4c5e-9f60-718293a4b5c6";

test("device and OS from common scanners", () => {
  assert.deepEqual([deviceFromUserAgent(UA.iphone), osFromUserAgent(UA.iphone)], ["mobile", "ios"]);
  assert.deepEqual([deviceFromUserAgent(UA.ipad), osFromUserAgent(UA.ipad)], ["tablet", "ios"]);
  assert.deepEqual([deviceFromUserAgent(UA.pixel), osFromUserAgent(UA.pixel)], ["mobile", "android"]);
  assert.deepEqual([deviceFromUserAgent(UA.galaxyTab), osFromUserAgent(UA.galaxyTab)], ["tablet", "android"]);
  assert.deepEqual([deviceFromUserAgent(UA.windows), osFromUserAgent(UA.windows)], ["desktop", "windows"]);
  assert.deepEqual([deviceFromUserAgent(UA.mac), osFromUserAgent(UA.mac)], ["desktop", "macos"]);
  assert.deepEqual([deviceFromUserAgent("SomeTV/1.0"), osFromUserAgent("SomeTV/1.0")], ["other", "other"]);
});

test("people count, link previews and scripts do not", () => {
  for (const ua of Object.values(UA)) assert.equal(isBot(ua), false, ua);
  for (const ua of [
    "",
    "WhatsApp/2.24.1 A",
    "facebookexternalhit/1.1",
    "TelegramBot (like TwitterBot)",
    "Slackbot-LinkExpanding 1.0",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "curl/8.5.0",
    "python-requests/2.32",
  ]) assert.equal(isBot(ua), true, ua);
});

test("country is a two-letter code or XX; Tor (T1) is unknown", () => {
  assert.equal(normalizeCountry("ie"), "IE");
  assert.equal(normalizeCountry("T1"), "XX");
  assert.equal(normalizeCountry(null), "XX");
  assert.equal(normalizeCountry("Ireland"), "XX");
});

test("codex: a scan event is only day, country, device and OS", () => {
  const e = scanEventFrom({ codeId: CODE, analytics: true, method: "GET", userAgent: UA.pixel, country: "DE", now: new Date("2026-11-29T23:59:59Z") });
  assert.deepEqual(e, { codeId: CODE, day: "2026-11-29", country: "DE", device: "mobile", os: "android" });
});

test("nothing is counted for HEAD, bots or codes with counting off", () => {
  const base = { codeId: CODE, analytics: true, method: "GET", userAgent: UA.iphone, country: "IE", now: new Date() };
  assert.equal(scanEventFrom({ ...base, method: "HEAD" }), null);
  assert.equal(scanEventFrom({ ...base, userAgent: "WhatsApp/2" }), null);
  assert.equal(scanEventFrom({ ...base, analytics: false }), null);
});

test("queue bodies are validated", () => {
  const good = { codeId: CODE, day: "2026-11-29", country: "IE", device: "mobile", os: "ios" };
  assert.deepEqual(parseScanEvent(good), good);
  assert.equal(parseScanEvent({ ...good, ip: "1.2.3.4" })?.hasOwnProperty("ip"), false);
  assert.equal(parseScanEvent({ ...good, codeId: "x" }), null);
  assert.equal(parseScanEvent({ ...good, os: "beos" }), null);
});

test("stats: periods, zero-filled days and shares", () => {
  assert.equal(parsePeriod("7"), 7);
  assert.equal(parsePeriod("365"), 30);
  assert.equal(parsePeriod(undefined), 30);
  assert.equal(periodStart(7, new Date("2026-11-29T10:00:00Z")), "2026-11-23");
  const rows: DailyCount[] = [
    { day: "2026-11-27", country: "IE", device: "mobile", os: "ios", scans: 3 },
    { day: "2026-11-27", country: "DE", device: "desktop", os: "windows", scans: 1 },
    { day: "2026-11-29", country: "IE", device: "mobile", os: "android", scans: 2 },
    { day: "2026-11-01", country: "FR", device: "mobile", os: "ios", scans: 50 },
  ];
  const s = summarize(rows, "2026-11-23", "2026-11-29");
  assert.equal(s.total, 6);
  assert.equal(s.byDay.length, 7);
  assert.deepEqual(s.byDay.map((d) => d.scans), [0, 0, 0, 0, 4, 0, 2]);
  assert.deepEqual(s.byCountry, [{ key: "IE", scans: 5 }, { key: "DE", scans: 1 }]);
  assert.deepEqual(s.byDevice[0], { key: "mobile", scans: 5 });
  assert.equal(percent(1, 1000), 1);
  assert.equal(percent(0, 10), 0);
});

test("digest week is the last full Monday–Sunday in UTC", () => {
  // Monday 30 Nov 2026, 08:00 UTC
  assert.deepEqual(lastFullWeek(new Date("2026-11-30T08:00:00Z")), {
    week: "2026-11-23", from: "2026-11-23", to: "2026-11-29", previousFrom: "2026-11-16", previousTo: "2026-11-22",
  });
  // Sunday still reports the week before
  assert.equal(lastFullWeek(new Date("2026-11-29T20:00:00Z")).week, "2026-11-16");
});

test("digest lists busiest codes first and leaves out codes with no scans", () => {
  const d = buildDigest([
    { name: "Menu", link: "l1", scans: 3, previous: 5 },
    { name: "Flyer", link: "l2", scans: 9, previous: 0 },
    { name: "Old", link: "l3", scans: 0, previous: 0 },
  ]);
  assert.deepEqual(d.codes.map((c) => c.name), ["Flyer", "Menu"]);
  assert.equal(d.total, 12);
  assert.equal(d.previousTotal, 5);
  assert.equal(weekChange(12, 5), 140);
  assert.equal(weekChange(3, 0), null);
});

test("advanced windows are consecutive, equal-length and UTC; free periods remain unchanged", async () => {
  const { comparisonPeriods, compareScanPeriods, parseAdvancedPeriod, dailyScansCsv, daysBetween } = await import("./stats.ts");
  const now = new Date("2026-03-01T04:30:00Z");
  const periods = comparisonPeriods(365, now);
  assert.equal(daysBetween(periods.from, periods.to).length, 365);
  assert.equal(daysBetween(periods.previousFrom, periods.previousTo).length, 365);
  assert.equal(Date.parse(periods.from) - Date.parse(periods.previousTo), 86_400_000);
  assert.equal(parsePeriod("180"), 30);
  assert.equal(parseAdvancedPeriod("180"), 180);
  assert.equal(parseAdvancedPeriod("365"), 365);
  assert.equal(parseAdvancedPeriod("500"), 30);
  assert.deepEqual(compareScanPeriods(150, 100), { previous: 100, change: 50 });
  assert.deepEqual(compareScanPeriods(0, 100), { previous: 100, change: -100 });
  assert.deepEqual(compareScanPeriods(12, 0), { previous: 0, change: null });
  assert.equal(dailyScansCsv([{ day: "2026-03-01", scans: 0 }]), "\uFEFFday,scans\r\n2026-03-01,0\r\n");
});
