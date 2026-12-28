import assert from "node:assert/strict";
import { test } from "node:test";
import * as nodeModule from "node:module";
import type { ResolveHookContext, ResolveFnOutput } from "node:module";
type Resolve = (specifier: string, context: ResolveHookContext) => ResolveFnOutput;
const { registerHooks } = nodeModule as typeof nodeModule & { registerHooks(hooks: { resolve: (specifier: string, context: ResolveHookContext, next: Resolve) => ResolveFnOutput }): void };
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../../../", import.meta.url));
// Public QR renderer alias used by the pure kit validator.
registerHooks({ resolve(specifier, context, next) {
  return next(specifier === "@/modules/qr-render" ? pathToFileURL(join(root, "modules/qr-render/index.ts")).href : specifier, context);
} });
const { normalizeKitName, parseKitStyle, hasKitRoom, kitWithStyle } = await import("./kit.ts");

test("brand kit names and entitlement limit boundaries", () => {
  assert.equal(normalizeKitName("  Cafe   menu  "), "Cafe menu");
  assert.equal(normalizeKitName(" "), null);
  assert.equal(normalizeKitName("a".repeat(61)), null);
  assert.equal(normalizeKitName("a".repeat(60)), "a".repeat(60));
  assert.equal(hasKitRoom(2, 3), true);
  assert.equal(hasKitRoom(3, 3), false);
  assert.equal(hasKitRoom(4, 3), false);
  assert.equal(hasKitRoom(0, 0), false);
});
test("brand kit stores only parsed QR style and honors the existing logo limit", () => {
  const style = parseKitStyle(JSON.stringify({ foreground: "#123456", modules: "dots", corners: "not-a-shape", logo: { kind: "image", dataUrl: "data:image/png;base64," + "A".repeat(200_004) }, frame: { text: "  scan\nme " }, unexpected: true }));
  assert.ok(style);
  assert.equal(style.foreground, "#123456");
  assert.equal(style.modules, "dots");
  assert.equal(style.corners, "square");
  assert.equal(style.logo, null);
  assert.equal(style.frame?.text, "scan me");
  assert.equal("unexpected" in style, false);
  assert.equal(parseKitStyle("not JSON"), null);
  assert.equal(parseKitStyle("[]"), null);
  assert.equal(parseKitStyle("x".repeat(300001)), null);
  assert.equal(parseKitStyle("")?.modules, "square");
});
test("the kit a code wears is found by its design, whatever the order of the stored fields", () => {
  const kit = (id: string, raw: object) => ({ id, name: id, style: parseKitStyle(JSON.stringify(raw))!, createdAt: "", updatedAt: "" });
  const plain = kit("plain", {});
  const framed = kit("framed", { foreground: "#1F4FA3", modules: "dots", frame: { text: "MENU" } });
  assert.equal(kitWithStyle([plain, framed], parseKitStyle(JSON.stringify({ frame: { text: "MENU" }, modules: "dots", foreground: "#1F4FA3" }))!)?.id, "framed");
  assert.equal(kitWithStyle([framed, plain], parseKitStyle("")!)?.id, "plain");
  assert.equal(kitWithStyle([plain, framed], parseKitStyle(JSON.stringify({ foreground: "#A01F52" }))!), undefined);
});
