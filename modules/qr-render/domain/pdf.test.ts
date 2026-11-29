import { test } from "node:test";
import assert from "node:assert/strict";
import { createMatrix } from "./matrix.ts";
import { layoutPositions, matrixToPdf, PRINT_LAYOUTS } from "./pdf.ts";

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

test("PDF has a valid cross-reference table", () => {
  const pdf = text(matrixToPdf(createMatrix("https://example.com")));
  assert.ok(pdf.startsWith("%PDF-1.4\n"));
  assert.ok(pdf.endsWith("%%EOF\n"));
  const xrefAt = Number(pdf.match(/startxref\n(\d+)/)?.[1]);
  assert.equal(pdf.slice(xrefAt, xrefAt + 4), "xref");
  const offsets = [...pdf.matchAll(/^(\d{10}) 00000 n $/gm)].map((match) => Number(match[1]));
  assert.equal(offsets.length, 5);
  offsets.forEach((offset, index) => assert.ok(pdf.startsWith(`${index + 1} 0 obj`, offset)));
});

test("PDF page has the layout's paper size", () => {
  const pdf = text(matrixToPdf(createMatrix("x"), undefined, PRINT_LAYOUTS.card));
  assert.match(pdf, /\/MediaBox \[0 0 240\.945 155\.906\]/);
});

test("every code on a sticker sheet fits the page with a gap", () => {
  const layout = PRINT_LAYOUTS.stickers;
  const positions = layoutPositions(layout);
  assert.equal(positions.length, 12);
  for (const { left, top } of positions) {
    assert.ok(left >= 5 && left + layout.codeSize <= layout.pageWidth - 5);
    assert.ok(top >= 5 && top + layout.codeSize <= layout.pageHeight - 5);
  }
});

test("colours become PDF fill colours", () => {
  const pdf = text(matrixToPdf(createMatrix("x"), { foreground: "#0F7B5F", background: "#FFFFFF" }));
  assert.match(pdf, /1\.000 1\.000 1\.000 rg/);
  assert.match(pdf, /0\.059 0\.482 0\.373 rg/);
});
