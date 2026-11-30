import { test } from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { createMatrix, QUIET_ZONE, type QrMatrix } from "./matrix.ts";
import {
  alignmentCentres,
  applyPreset,
  DEFAULT_STYLE,
  excavate,
  logoBox,
  parseQrStyle,
  presetOf,
  renderStyledSvg,
  styleEcc,
  type QrStyle,
} from "./style.ts";
import { PRESET_ICON_IDS } from "./icons.ts";

function decode(matrix: QrMatrix): string | null {
  const scale = 6;
  const side = (matrix.size + QUIET_ZONE * 2) * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      if (matrix.modules[Math.floor(y / scale) - QUIET_ZONE]?.[Math.floor(x / scale) - QUIET_ZONE]) {
        const i = (y * side + x) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
      }
    }
  }
  return jsQR(pixels, side, side)?.data ?? null;
}

test("a code with the logo area cleared still scans at level H", () => {
  for (const text of [
    "HTTPS://LTQR.NET/ABCDEFG",
    "https://yourcafe.com/menu?table=12",
    "WIFI:T:WPA;S:Cafe Guest;P:supersecret123;;",
    "https://example.com/" + "a".repeat(200),
  ]) {
    const matrix = createMatrix(text, "H");
    assert.equal(decode(excavate(matrix, logoBox(matrix))), text, text);
  }
});

test("logo box is centred on whole modules and stays under 5 % of the code", () => {
  for (let version = 1; version <= 40; version++) {
    const size = version * 4 + 17;
    const box = logoBox({ size, modules: [] });
    assert.equal(box.x * 2 + box.size, size);
    assert.ok(Number.isInteger(box.x));
    assert.ok((box.size * box.size) / (size * size) < 0.06, `version ${version}`);
  }
});

test("alignment pattern table matches the real matrix", () => {
  for (const text of ["a", "a".repeat(40), "a".repeat(200), "a".repeat(900), "a".repeat(2000)]) {
    const matrix = createMatrix(text, "M");
    for (const [cx, cy] of alignmentCentres(matrix.size)) {
      assert.ok(matrix.modules[cy][cx], "centre dark");
      assert.ok(!matrix.modules[cy][cx + 1] && !matrix.modules[cy - 1][cx], "inner ring light");
      assert.ok(matrix.modules[cy + 2][cx + 2] && matrix.modules[cy - 2][cx], "outer ring dark");
    }
  }
});

test("presets switch shapes and the logo needs level H", () => {
  const dots = applyPreset(DEFAULT_STYLE, "dots");
  assert.equal(presetOf(dots), "dots");
  const logo = applyPreset(dots, "logo");
  assert.equal(presetOf(logo), "logo");
  assert.equal(logo.modules, "dots");
  assert.equal(styleEcc(logo, "Q"), "H");
  assert.equal(styleEcc(DEFAULT_STYLE, "Q"), "Q");
  assert.equal(presetOf(applyPreset(logo, "classic")), "classic");
});

test("stored styles are cleaned: bad colours, unknown icons, foreign images", () => {
  assert.deepEqual(parseQrStyle(null), DEFAULT_STYLE);
  assert.deepEqual(parseQrStyle("nope"), DEFAULT_STYLE);
  const parsed = parseQrStyle({
    modules: "stars",
    corners: "circle",
    foreground: "red",
    background: "#fafafa",
    logo: { kind: "preset", id: "toString" },
    frame: { text: "  Scan\nme  for the menu, please, thank you  " },
  });
  assert.equal(parsed.modules, "square");
  assert.equal(parsed.corners, "circle");
  assert.equal(parsed.foreground, DEFAULT_STYLE.foreground);
  assert.equal(parsed.background, "#FAFAFA");
  assert.equal(parsed.logo, null);
  assert.equal(parsed.frame?.text, "Scan me for the menu, pl");
  assert.equal(parsed.frame?.text.length, 24);

  const svgImage = parseQrStyle({ logo: { kind: "image", dataUrl: "data:image/svg+xml;base64,PHN2Zz4=" } });
  assert.equal(svgImage.logo, null);
  const remote = parseQrStyle({ logo: { kind: "image", dataUrl: "https://evil.example/x.png" } });
  assert.equal(remote.logo, null);
  const png = parseQrStyle({ logo: { kind: "image", dataUrl: "data:image/png;base64,iVBORw0KGgo=" } });
  assert.deepEqual(png.logo, { kind: "image", dataUrl: "data:image/png;base64,iVBORw0KGgo=" });
});

test("SVG escapes the frame text and draws every preset icon", () => {
  const matrix = createMatrix("HTTPS://LTQR.NET/ABCDEFG", "H");
  const style: QrStyle = { ...DEFAULT_STYLE, frame: { text: `<b>"Menu" & more</b>` } };
  const svg = renderStyledSvg(matrix, style);
  assert.ok(!svg.includes("<b>"));
  assert.match(svg, /&#60;b&#62;&#34;Menu&#34; &#38; more/);
  for (const id of PRESET_ICON_IDS) {
    const withIcon = renderStyledSvg(matrix, { ...DEFAULT_STYLE, logo: { kind: "preset", id } });
    assert.match(withIcon, /<g transform=/, id);
  }
});

test("uploaded image can be left out for canvas export", () => {
  const matrix = createMatrix("HTTPS://LTQR.NET/ABCDEFG", "H");
  const style: QrStyle = { ...DEFAULT_STYLE, logo: { kind: "image", dataUrl: "data:image/png;base64,iVBORw0KGgo=" } };
  assert.match(renderStyledSvg(matrix, style), /<image href="data:image\/png/);
  assert.doesNotMatch(renderStyledSvg(matrix, style, { embedImage: false }), /<image/);
});
