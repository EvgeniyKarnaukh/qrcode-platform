import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MAX_ROWS_PER_IMPORT, looksLikeLink, parseCodeList } from "./csv.ts";
import { crc32, createZip } from "./zip.ts";
import { exportCsv, codeFileName } from "./export.ts";

test("one link per line, blank lines skipped, line numbers kept", () => {
  const { rows, issue } = parseCodeList("https://a.com/1\n\nb.com/2\r\n  https://c.com  \n");
  assert.equal(issue, null);
  assert.deepEqual(rows, [
    { line: 1, destination: "https://a.com/1", name: "" },
    { line: 3, destination: "b.com/2", name: "" },
    { line: 4, destination: "https://c.com", name: "" },
  ]);
});

test("CSV with a header in any column order, Excel BOM and semicolons", () => {
  const { rows, issue } = parseCodeList("﻿Name;URL\nTable 1;https://cafe.ie/t1\nTable 2;https://cafe.ie/t2\n");
  assert.equal(issue, null);
  assert.deepEqual(
    rows.map((r) => [r.name, r.destination]),
    [
      ["Table 1", "https://cafe.ie/t1"],
      ["Table 2", "https://cafe.ie/t2"],
    ],
  );
});

test("comma CSV with quotes, commas inside quoted links and names", () => {
  const { rows } = parseCodeList('link,name\n"https://a.com/x?a=1,2","Shop, Dublin"\nhttps://b.com,"Say ""hi"""\n');
  assert.deepEqual(rows, [
    { line: 2, destination: "https://a.com/x?a=1,2", name: "Shop, Dublin" },
    { line: 3, destination: "https://b.com", name: 'Say "hi"' },
  ]);
});

test("pasted from a spreadsheet without header: tabs, link found in either column", () => {
  const { rows } = parseCodeList("Door A\thttps://a.com\nhttps://b.com\tDoor B\n");
  assert.deepEqual(
    rows.map((r) => [r.destination, r.name]),
    [
      ["https://a.com", "Door A"],
      ["https://b.com", "Door B"],
    ],
  );
});

test("a bare link first and names further down, as in the example on the page", () => {
  const { rows } = parseCodeList("https://a.com/menu\nTable 2, https://a.com/table-2\nhttps://a.com/3, Table 3");
  assert.deepEqual(
    rows.map((r) => [r.destination, r.name]),
    [
      ["https://a.com/menu", ""],
      ["https://a.com/table-2", "Table 2"],
      ["https://a.com/3", "Table 3"],
    ],
  );
});

test("map links keep their coordinates in a comma list", () => {
  const { rows } = parseCodeList(
    "Office,https://www.google.com/maps/@53.3498,-6.2603,15z\nhttps://maps.google.com/?q=53.3498,-6.2603\nhttps://a.com/?table=5,12\nhttps://a.com/?v=1.5,2.0 beta",
  );
  assert.deepEqual(
    rows.map((r) => [r.destination, r.name]),
    [
      ["https://www.google.com/maps/@53.3498,-6.2603,15z", "Office"],
      ["https://maps.google.com/?q=53.3498,-6.2603", ""],
      ["https://a.com/?table=5", "12"],
      ["https://a.com/?v=1.5", "2.0 beta"],
    ],
  );
});

test("header with a name but no link column is reported", () => {
  assert.equal(parseCodeList("name,city\nA,Cork\n").issue, "no-link-column");
});

test("empty input and too many rows are reported", () => {
  assert.equal(parseCodeList("  \n\n").issue, "empty");
  assert.equal(parseCodeList("url\n").issue, "empty");
  const many = Array.from({ length: MAX_ROWS_PER_IMPORT + 1 }, (_, i) => `https://a.com/${i}`).join("\n");
  assert.equal(parseCodeList(many).issue, "too-many-rows");
  assert.equal(parseCodeList(many, MAX_ROWS_PER_IMPORT + 1).rows.length, MAX_ROWS_PER_IMPORT + 1);
});

test("looksLikeLink tells links from labels", () => {
  assert.ok(looksLikeLink("https://x"));
  assert.ok(looksLikeLink("cafe.ie/menu"));
  assert.ok(!looksLikeLink("Table 1"));
  assert.ok(!looksLikeLink("someone@cafe.ie"));
});

test("crc32 matches the standard check value", () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
});

test("createZip makes a file that unzip reads back", (t) => {
  const enc = new TextEncoder();
  const zip = createZip([
    { name: "01-abc.svg", data: enc.encode("<svg/>") },
    { name: "codes.csv", data: enc.encode("a,b\r\n") },
  ]);
  const dir = mkdtempSync(join(tmpdir(), "zip-"));
  const file = join(dir, "t.zip");
  writeFileSync(file, zip);
  try {
    execFileSync("python3", ["--version"]);
  } catch {
    t.skip("python3 not available");
    return;
  }
  const script = "import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(';'.join(n+'='+z.read(n).decode() for n in z.namelist()))";
  const listing = execFileSync("python3", ["-c", script, file]).toString();
  assert.equal(listing.trim(), "01-abc.svg=<svg/>;codes.csv=a,b\r\n".trim());
});

test("export CSV escapes cells and blocks spreadsheet formulas", () => {
  const csv = exportCsv([
    { position: 1, name: "=HYPERLINK(1)", shortLink: "https://ltqr.net/abc", destination: "https://a.com/?x=1,2", svg: "svg/01-abc.svg", png: "png/01-abc.png" },
  ]);
  assert.ok(csv.startsWith("﻿number,name,short_link,opens,svg,png\r\n"));
  assert.ok(csv.includes("1,'=HYPERLINK(1),https://ltqr.net/abc,\"https://a.com/?x=1,2\",svg/01-abc.svg,png/01-abc.png"));
});

test("file names keep list order", () => {
  assert.equal(codeFileName(3, "abc", 9), "03-abc");
  assert.equal(codeFileName(3, "abc", 120), "003-abc");
});
