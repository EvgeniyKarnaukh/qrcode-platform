import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildAccountExport,
  codesCsv,
  csvCell,
  exportFileName,
  exportJson,
  parseExportFormat,
  type ExportCode,
} from "./export.ts";

const code: ExportCode = {
  slug: "abc123",
  shortLink: "https://ltqr.net/ABC123",
  name: "Menu, table 4",
  contentType: "url",
  destination: "https://cafe.example/menu",
  status: "active",
  createdAt: "2026-11-29T10:00:00.000Z",
  updatedAt: "2026-11-29T11:00:00.000Z",
  paidAt: "2026-11-29T10:01:00.000Z",
  folder: "=Menus",
  tags: ["Lunch, special", "Table 4"],
};

test("csvCell quotes separators and neutralises formulas", () => {
  assert.equal(csvCell("plain"), "plain");
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell("a,b"), '"a,b"');
  assert.equal(csvCell("=HYPERLINK(1)"), "'=HYPERLINK(1)");
  assert.equal(csvCell("-1"), "'-1");
});

test("codesCsv has a BOM, a header and one row per code", () => {
  const csv = codesCsv([code, { ...code, slug: "x2", name: null, paidAt: null, folder: null, tags: [] }]);
  assert.ok(csv.startsWith("﻿short_link,slug,name,type,opens,status,created_at,updated_at,paid_at,folder,tags\r\n"));
  const lines = csv.trimEnd().split("\r\n");
  assert.equal(lines.length, 3);
  assert.equal(
    lines[1],
    'https://ltqr.net/ABC123,abc123,"Menu, table 4",url,https://cafe.example/menu,active,2026-11-29T10:00:00.000Z,2026-11-29T11:00:00.000Z,2026-11-29T10:01:00.000Z,\'=Menus,"[""Lunch, special"",""Table 4""]"',
  );
  assert.ok(lines[2].endsWith("active,2026-11-29T10:00:00.000Z,2026-11-29T11:00:00.000Z,,,[]"));
});

test("codesCsv with no codes still has the header", () => {
  assert.equal(codesCsv([]).trimEnd().split("\r\n").length, 1);
});

test("JSON export is versioned and round-trips", () => {
  const now = new Date("2026-11-29T12:00:00Z");
  const data = buildAccountExport({ email: "a@b.ie", codes: [code], orders: [], now });
  const parsed = JSON.parse(exportJson(data));
  assert.equal(parsed.format, "lifetimeqrcode.export");
  assert.equal(parsed.version, 1);
  assert.equal(parsed.exportedAt, "2026-11-29T12:00:00.000Z");
  assert.deepEqual(parsed.codes, [code]);
  assert.deepEqual(parsed.orders, []);
});

test("format and file name", () => {
  assert.equal(parseExportFormat("csv"), "csv");
  assert.equal(parseExportFormat("json"), "json");
  assert.equal(parseExportFormat("xml"), null);
  assert.equal(parseExportFormat(null), null);
  assert.equal(exportFileName("json", new Date("2026-11-29T23:59:00Z")), "lifetimeqrcode-export-2026-11-29.json");
});

test("full export adds daily scan history without changing free JSON or codes CSV", async () => {
  const { withScanHistory, scansCsv } = await import("./export.ts");
  const now = new Date("2026-11-29T12:00:00Z");
  const data = buildAccountExport({ email: "a@b.ie", codes: [code], orders: [], now });
  const scans = [{ code: code.slug, shortLink: code.shortLink, day: "2026-11-28", scans: 12 }];
  assert.equal(exportJson(withScanHistory(data)), exportJson(data));
  assert.equal(Object.hasOwn(withScanHistory(data), "scans"), false);
  assert.deepEqual(JSON.parse(exportJson(withScanHistory(data, scans))).scans, scans);
  assert.deepEqual(JSON.parse(exportJson(withScanHistory(data, []))).scans, []);
  assert.equal(codesCsv(withScanHistory(data, scans).codes), codesCsv(data.codes));
  assert.equal(scansCsv(scans), "\uFEFFcode,short_link,day,scans\r\nabc123,https://ltqr.net/ABC123,2026-11-28,12\r\n");
});
