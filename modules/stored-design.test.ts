import assert from "node:assert/strict";
import { test } from "node:test";
import { inlineLogo, logoFileId, withInlineLogo, withLogoFile } from "./files/domain/logo.ts";
import { DEFAULT_STYLE, parseQrStyle } from "./qr-render/index.ts";

// How the files module and qr-render read the same design (ADR 0013).
const PNG = "iVBORw0KGgo=";
const ID = "a".repeat(64);
const design = { ...DEFAULT_STYLE, modules: "dots" as const, logo: { kind: "image" as const, dataUrl: `data:image/png;base64,${PNG}` } };

test("a design survives the trip to a stored file and back unchanged", () => {
  assert.equal(inlineLogo(design), PNG);
  const saved = withLogoFile(design, ID);
  assert.equal(JSON.stringify(saved).includes(PNG), false);
  assert.equal(logoFileId(saved), ID);
  assert.deepEqual(parseQrStyle(withInlineLogo(saved, PNG)), design);
});

test("a design saved before the move, with the logo inside, still reads the same", () => {
  assert.equal(logoFileId(design), null);
  assert.deepEqual(parseQrStyle(design), design);
});

test("a form cannot point a design at a stored file", () => {
  assert.equal(parseQrStyle(withLogoFile(design, ID)).logo, null);
});
