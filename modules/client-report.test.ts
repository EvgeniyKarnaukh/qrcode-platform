import assert from "node:assert/strict";
import { test } from "node:test";
import { clientReportCsv } from "../app/[lang]/dashboard/clients/[id]/report-data.ts";

test("client reports have stable columns, include zero scans and escape quotes and formulas", () => {
  assert.equal(clientReportCsv([
    { name: 'Cafe, "menu"', shortLink: "https://ltqr.net/A", scans: 0 },
    { name: " =1+1", shortLink: "https://ltqr.net/B", scans: 12 },
  ]), '\uFEFFcode,short_link,scans_30_days\r\n"Cafe, ""menu""",https://ltqr.net/A,0\r\n\' =1+1,https://ltqr.net/B,12\r\n');
});
