import { test } from "node:test";
import assert from "node:assert/strict";
import { inflateSync } from "node:zlib";
import jsQR from "jsqr";
import { encode } from "uqr";
import { INTER_REGULAR, INTER_SEMIBOLD } from "../server/report-fonts.ts";
import { parseCodeList } from "./csv.ts";
import { readFont } from "./font.ts";
import { codePng } from "./png.ts";
import { buildReport, type ReportCode, type ReportTexts } from "./report.ts";
import { createZip } from "./zip.ts";

const QUIET_ZONE = 4;
const createMatrix = (text: string, ecc: "Q") => ({ modules: encode(text, { ecc, border: 0, boostEcc: false }).data });
const load = (packed: string) => readFont(new Uint8Array(inflateSync(Buffer.from(packed, "base64"))));
const fonts = { regular: load(INTER_REGULAR), bold: load(INTER_SEMIBOLD) };

const texts: ReportTexts = {
  brand: "Lifetime QR Code",
  title: "QR code report",
  facts: [{ label: "Project", value: "Bus stops" }],
  promiseTitle: "How these codes work",
  promise: ["Each code opens a short link."],
  listTitle: "All codes",
  stopped: "Stopped",
  missingCharacters: "Some characters cannot be shown.",
  page: (page, total) => `Page ${page} of ${total}`,
};

const code = (position: number, over: Partial<ReportCode> = {}): ReportCode => ({
  position,
  name: `Stop ${position}`,
  shortLink: `https://ltqr.net/abc${position}`,
  destination: `https://example.com/stops/${position}`,
  working: true,
  modules: createMatrix(`HTTPS://LTQR.NET/ABC${position}`, "Q").modules,
  ...over,
});

/** Text of every page, read back through the report's own fonts. */
function pageTexts(pdf: Uint8Array): string[] {
  const raw = Buffer.from(pdf).toString("latin1");
  const back = (font: ReturnType<typeof load>) => {
    const map = new Map<number, string>();
    for (let c = 32; c < 0x2200; c++) if (font.glyph(c)) map.set(font.glyph(c), String.fromCodePoint(c));
    return map;
  };
  const maps = { R: back(fonts.regular), B: back(fonts.bold) };
  const pages: string[] = [];
  for (const match of raw.matchAll(/\/Length (\d+) \/Filter \/FlateDecode >>\nstream\n/g)) {
    const from = match.index + match[0].length;
    const content = inflateSync(Buffer.from(pdf).subarray(from, from + Number(match[1]))).toString("latin1");
    if (!content.includes("BT ")) continue;
    pages.push(
      [...content.matchAll(/\/([RB]) [\d.]+ Tf .*?<([0-9a-f]*)> Tj/g)]
        .map(([, font, hex]) => (hex.match(/.{4}/g) ?? []).map((g) => maps[font as "R" | "B"].get(parseInt(g, 16))).join(""))
        .join("\n"),
    );
  }
  return pages;
}

test("the PNG decodes to the short link and is at least 100 mm at 300 dpi", () => {
  const text = "HTTPS://LTQR.NET/ABCDEFG";
  const png = Buffer.from(codePng(createMatrix(text, "Q").modules, QUIET_ZONE, "#141B2B", "#FFFFFF"));
  const side = png.readUInt32BE(16);
  assert.ok(side >= 1181, `${side} px`);
  const at = png.indexOf("IDAT");
  const data = inflateSync(png.subarray(at + 4, at + 4 + png.readUInt32BE(at - 4)));
  const stride = 1 + Math.ceil(side / 8);
  const rgba = new Uint8ClampedArray(side * side * 4);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const dark = (data[y * stride + 1 + (x >> 3)] >> (7 - (x & 7))) & 1;
      rgba.set(dark ? [20, 27, 43, 255] : [255, 255, 255, 255], (y * side + x) * 4);
    }
  }
  assert.equal(jsQR(rgba, side, side)?.data, text);
});

test("the report lists every code once, in order, on numbered pages", () => {
  const pages = pageTexts(buildReport(texts, Array.from({ length: 41 }, (_, i) => code(i + 1)), fonts));
  assert.equal(pages.length, 4);
  assert.match(pages[0], /Bus stops[^]*Page 1 of 4/);
  const listed = pages.slice(1).join("\n").match(/^\d+\. Stop \d+$/gm);
  assert.deepEqual(listed, Array.from({ length: 41 }, (_, i) => `${i + 1}. Stop ${i + 1}`));
  assert.match(pages[3], /https:\/\/ltqr\.net\/abc41\nhttps:\/\/example\.com\/stops\/41/);
});

test("names in every site language print as written", () => {
  const names = ["Größe Straße", "Café à l’œuvre", "Niño ¿qué?", "Zażółć gęślą jaźń", "Їжак, ґанок, єдність", "İğne şöğüt çiçek", "Cão às três", "Ελλάδα"];
  const [first, list] = pageTexts(buildReport(texts, names.map((name, i) => code(i + 1, { name })), fonts));
  for (const name of names) assert.ok(list.includes(name), name);
  assert.ok(!first.includes(texts.missingCharacters));
});

test("characters the font lacks become ? and the first page says so", () => {
  const [first, list] = pageTexts(buildReport(texts, [code(1, { name: "停留所 A" })], fonts));
  assert.match(list, /1\. \?\?\? A/);
  assert.ok(first.includes(texts.missingCharacters));
});

test("stopped codes are marked and long links are cut with an ellipsis", () => {
  const [, list] = pageTexts(buildReport(texts, [code(1, { working: false, destination: `https://example.com/${"a".repeat(400)}` })], fonts));
  assert.match(list, /\nStopped\n/);
  assert.match(list, /a…$/m);
});

test("every object of the PDF is where its index says", () => {
  const raw = Buffer.from(buildReport(texts, [code(1)], fonts)).toString("latin1");
  const offsets = [...raw.slice(raw.lastIndexOf("xref\n0 ")).matchAll(/^(\d{10}) 00000 n /gm)];
  assert.ok(offsets.length > 10);
  offsets.forEach(([, offset], i) => assert.ok(raw.startsWith(`${i + 1} 0 obj\n`, Number(offset)), `object ${i + 1}`));
});

test("1,000 codes: list read, pictures, spreadsheet-sized ZIP and report within seconds", () => {
  const { rows, issue } = parseCodeList(Array.from({ length: 1000 }, (_, i) => `Stop ${i + 1},https://example.com/${i + 1}`).join("\n"));
  assert.equal(issue, null);
  assert.equal(rows.length, 1000);
  const started = Date.now();
  const codes = rows.map((row, i) => code(i + 1, { name: row.name, destination: row.destination }));
  const zip = createZip([
    ...codes.map((c) => ({ name: `png/${c.position}.png`, data: codePng(c.modules, QUIET_ZONE, "#141B2B", "#FFFFFF") })),
    { name: "report.pdf", data: buildReport(texts, codes, fonts) },
  ]);
  const seconds = (Date.now() - started) / 1000;
  assert.ok(seconds < 30, `${seconds} s`);
  assert.ok(zip.length < 20_000_000, `${zip.length} bytes`);
});
