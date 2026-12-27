import { test } from "node:test";
import assert from "node:assert/strict";
import { formatWhen } from "./time.ts";

test("Dublin summer time and midnight are civil dates", () => {
  const now = new Date("2026-07-01T22:30:00Z");
  assert.equal(formatWhen("2026-07-01T23:15:00Z", now), "tomorrow, 00:15");
  assert.equal(formatWhen("2026-07-01T12:00:00Z", now), "today, 13:00");
  assert.equal(formatWhen("2026-06-30T23:00:00Z", now), "today, 00:00");
});
test("Dublin winter time and New Year", () => {
  const now = new Date("2026-12-31T23:59:00Z");
  assert.equal(formatWhen("2027-01-01T00:00:00Z", now), "tomorrow, 00:00");
  assert.equal(formatWhen("2027-01-02T09:15:00Z", now), "2 Jan 2027, 09:15");
  assert.equal(formatWhen("2026-12-18T18:40:00Z", now), "18 Dec, 18:40");
  assert.equal(formatWhen(null, now), "—");
});
