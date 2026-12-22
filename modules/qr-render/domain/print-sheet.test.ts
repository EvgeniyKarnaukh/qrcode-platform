import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as nodeModule from "node:module";
import type { ResolveFnOutput, ResolveHookContext } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { createMatrix } from "./matrix.ts";
import { layoutPositions, PRINT_LAYOUTS } from "./pdf.ts";
import { applyPreset, DEFAULT_STYLE, styledLayout, type StylePreset } from "./style.ts";

// Run the actual application print-sheet builder without a DOM or a browser.
const root = fileURLToPath(new URL("../../../", import.meta.url));
type Resolve = (specifier: string, context: ResolveHookContext) => ResolveFnOutput;
const { registerHooks } = nodeModule as typeof nodeModule & {
  registerHooks(hooks: { resolve: (specifier: string, context: ResolveHookContext, nextResolve: Resolve) => ResolveFnOutput }): void;
};
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = join(root, specifier.slice(2));
    const file = [base, base + ".ts", join(base, "index.ts")].find((candidate) =>
      candidate.endsWith(".ts") && existsSync(candidate));
    return nextResolve(file ? pathToFileURL(file).href : specifier, context);
  },
});
const { renderStyledPrintSheet } = await import("@/app/_lib/styled-download.ts");

const matrix = createMatrix("https://example.com/menu");
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
function pictures(markup: string) {
  return [...markup.matchAll(/<img src="data:image\/svg\+xml;charset=utf-8,([^"]+)" alt="" style="position:absolute;left:([^;]+)mm;top:([^;]+)mm;width:([^;]+)mm;height:([^;]+)mm">/g)]
    .map(([, src, x, y, w, h]) => ({ svg: decodeURIComponent(src), x: Number(x), y: Number(y), w: Number(w), h: Number(h) }));
}

// Frames are a single caption-band type in this version, so exercise three
// different styled/framed presets with distinct captions.
for (const [preset, caption] of [
  ["classic", "SCAN ME"],
  ["rounded", "MENU"],
  ["dots", "OPEN LINK"],
] as const satisfies readonly (readonly [StylePreset, string])[]) {
  test(`sticker sheet fits the whole ${preset} framed QR in every 50 mm cell`, () => {
    const style = { ...applyPreset(DEFAULT_STYLE, preset), frame: { text: caption } };
    const layout = PRINT_LAYOUTS.stickers;
    const intrinsic = styledLayout(matrix, style);
    assert.ok(intrinsic.height > intrinsic.width);
    const printed = pictures(renderStyledPrintSheet(matrix, style, layout, "Sticker sheet"));
    const cells = layoutPositions(layout);
    assert.equal(printed.length, 12);
    printed.forEach(({ svg, x, y, w, h }, i) => {
      const cell = cells[i];
      near(h, layout.codeSize);
      near(w / h, intrinsic.width / intrinsic.height);
      assert.ok(w < layout.codeSize);
      near(x + w / 2, cell.left + layout.codeSize / 2);
      near(y + h / 2, cell.top + layout.codeSize / 2);
      assert.ok(x >= cell.left - 1e-8 && x + w <= cell.left + layout.codeSize + 1e-8);
      assert.ok(y >= cell.top - 1e-8 && y + h <= cell.top + layout.codeSize + 1e-8);
      assert.ok(x + w <= layout.pageWidth && y + h <= layout.pageHeight);
      assert.ok(svg.includes(`viewBox="0 0 ${intrinsic.width} ${intrinsic.height}"`));
      assert.ok(svg.includes(`>${caption}</text>`), "frame caption is still present");
    });
  });
}

test("unframed QR retains the original size and position in every print layout", () => {
  for (const layout of Object.values(PRINT_LAYOUTS)) {
    const printed = pictures(renderStyledPrintSheet(matrix, DEFAULT_STYLE, layout, "QR"));
    const cells = layoutPositions(layout);
    assert.equal(printed.length, cells.length);
    printed.forEach(({ x, y, w, h }, i) => {
      near(w, layout.codeSize);
      near(h, layout.codeSize);
      near(x, cells[i].left);
      near(y, cells[i].top);
    });
  }
});
