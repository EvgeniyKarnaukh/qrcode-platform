import type { ErrorCorrection, QrMatrix } from "./matrix.ts";
import { QUIET_ZONE } from "./matrix.ts";
import { PRESET_ICONS, type PresetIconId } from "./icons.ts";

/**
 * How a QR picture looks. Every option keeps the code scannable: shapes stay
 * inside their module, finder patterns keep their 7-module size, a logo
 * switches the code to error correction H and covers at most ~5 % of it.
 */
export type ModuleShape = "square" | "rounded" | "dots";
export type CornerShape = "square" | "rounded" | "circle";
export type StylePreset = "classic" | "rounded" | "dots" | "logo";

export type QrLogo =
  | { kind: "preset"; id: PresetIconId }
  /** Our own PNG, made in the browser from the upload (max 256 px). Never raw SVG. */
  | { kind: "image"; dataUrl: string };

export interface QrStyle {
  v: 1;
  modules: ModuleShape;
  corners: CornerShape;
  foreground: string;
  background: string;
  logo: QrLogo | null;
  /** A frame with a call to action under the code, like "SCAN ME". */
  frame: { text: string } | null;
}

export const DEFAULT_STYLE: QrStyle = {
  v: 1,
  modules: "square",
  corners: "square",
  foreground: "#141B2B",
  background: "#FFFFFF",
  logo: null,
  frame: null,
};

export const STYLE_PRESETS: StylePreset[] = ["classic", "rounded", "dots", "logo"];
export const FRAME_TEXT_MAX = 24;
/** Base64 of a 256 px PNG is far below this; anything bigger is not ours. */
export const LOGO_DATA_URL_MAX = 200_000;

const HEX = /^#[0-9a-f]{6}$/i;
const PNG_DATA_URL = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;

/** Applies one of the four visible styles and keeps colours and frame. */
export function applyPreset(style: QrStyle, preset: StylePreset): QrStyle {
  switch (preset) {
    case "classic":
      return { ...style, modules: "square", corners: "square", logo: null };
    case "rounded":
      return { ...style, modules: "rounded", corners: "rounded", logo: null };
    case "dots":
      return { ...style, modules: "dots", corners: "circle", logo: null };
    case "logo":
      return {
        ...style,
        modules: style.modules === "square" ? "rounded" : style.modules,
        corners: style.corners === "square" ? "rounded" : style.corners,
        logo: style.logo ?? { kind: "preset", id: "link" },
      };
  }
}

/** Which of the four buttons a style matches, or null for a custom mix. */
export function presetOf(style: QrStyle): StylePreset | null {
  if (style.logo) return "logo";
  if (style.modules === "square" && style.corners === "square") return "classic";
  if (style.modules === "rounded" && style.corners === "rounded") return "rounded";
  if (style.modules === "dots" && style.corners === "circle") return "dots";
  return null;
}

/** A logo hides modules, so the code needs the strongest error correction (30 %). */
export function styleEcc(style: QrStyle, base: ErrorCorrection): ErrorCorrection {
  return style.logo ? "H" : base;
}

export function cleanFrameText(text: string): string {
  return text.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, FRAME_TEXT_MAX);
}

/** Reads a style from storage or a form. Anything unknown falls back to the safe default. */
export function parseQrStyle(input: unknown): QrStyle {
  if (!input || typeof input !== "object") return DEFAULT_STYLE;
  const raw = input as Record<string, unknown>;
  const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  const color = (value: unknown, fallback: string) =>
    typeof value === "string" && HEX.test(value) ? value.toUpperCase() : fallback;

  let logo: QrLogo | null = null;
  const rawLogo = raw.logo as Record<string, unknown> | null | undefined;
  if (rawLogo && typeof rawLogo === "object") {
    if (rawLogo.kind === "preset" && typeof rawLogo.id === "string" && Object.hasOwn(PRESET_ICONS, rawLogo.id)) {
      logo = { kind: "preset", id: rawLogo.id as PresetIconId };
    } else if (
      rawLogo.kind === "image" &&
      typeof rawLogo.dataUrl === "string" &&
      rawLogo.dataUrl.length <= LOGO_DATA_URL_MAX &&
      PNG_DATA_URL.test(rawLogo.dataUrl)
    ) {
      logo = { kind: "image", dataUrl: rawLogo.dataUrl };
    }
  }

  const rawFrame = raw.frame as Record<string, unknown> | null | undefined;
  const frameText = rawFrame && typeof rawFrame.text === "string" ? cleanFrameText(rawFrame.text) : "";

  return {
    v: 1,
    modules: pick(raw.modules, ["square", "rounded", "dots"] as const, "square"),
    corners: pick(raw.corners, ["square", "rounded", "circle"] as const, "square"),
    foreground: color(raw.foreground, DEFAULT_STYLE.foreground),
    background: color(raw.background, DEFAULT_STYLE.background),
    logo,
    frame: frameText ? { text: frameText } : null,
  };
}

/** True if this style is the plain default (nothing worth saving). */
export function isDefaultStyle(style: QrStyle): boolean {
  return JSON.stringify(parseQrStyle(style)) === JSON.stringify(DEFAULT_STYLE);
}

// ---------------------------------------------------------------------------
// Geometry

export interface LogoBox {
  /** Top-left corner and side, in modules, without the quiet zone. */
  x: number;
  y: number;
  size: number;
}

/**
 * The square in the middle that a logo covers: about 22 % of the side
 * (under 5 % of the area), centred on whole modules.
 */
export function logoBox(matrix: QrMatrix): LogoBox {
  // Nearest side with the same parity as the code, so the box sits on whole modules.
  const target = matrix.size * 0.22;
  let size = Math.floor(target);
  if (size % 2 !== matrix.size % 2) size -= 1;
  if (target - size > 1) size += 2;
  const x = (matrix.size - size) / 2;
  return { x, y: x, size };
}

/** Clears the modules under the logo so the picture shows no half-hidden dots. */
export function excavate(matrix: QrMatrix, box: LogoBox): QrMatrix {
  return {
    size: matrix.size,
    modules: matrix.modules.map((row, y) =>
      row.map((dark, x) => dark && !(x >= box.x && x < box.x + box.size && y >= box.y && y < box.y + box.size)),
    ),
  };
}

/** The three 7x7 finder patterns (the big squares in the corners). */
export function isFinder(size: number, x: number, y: number): boolean {
  return (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
}

/** Centres of the 5x5 alignment patterns (ISO/IEC 18004 table E.1), by version. */
const ALIGNMENT_STEPS = [
  [], [], [18], [22], [26], [30], [34], [22, 38], [24, 42], [26, 46], [28, 50], [30, 54], [32, 58], [34, 62],
  [26, 46, 66], [26, 48, 70], [26, 50, 74], [30, 54, 78], [30, 56, 82], [30, 58, 86], [34, 62, 90],
  [28, 50, 72, 94], [26, 50, 74, 98], [30, 54, 78, 102], [28, 54, 80, 106], [32, 58, 84, 110], [30, 58, 86, 114],
  [34, 62, 90, 118], [26, 50, 74, 98, 122], [30, 54, 78, 102, 126], [26, 52, 78, 104, 130], [30, 56, 82, 108, 134],
  [34, 60, 86, 112, 138], [30, 58, 86, 114, 142], [34, 62, 90, 118, 146], [30, 54, 78, 102, 126, 150],
  [24, 50, 76, 102, 128, 154], [28, 54, 80, 106, 132, 158], [32, 58, 84, 110, 136, 162], [26, 54, 82, 110, 138, 166],
  [30, 58, 86, 114, 142, 170],
];

export function alignmentCentres(size: number): [number, number][] {
  const version = (size - 17) / 4;
  const steps = ALIGNMENT_STEPS[version] ?? [];
  if (!steps.length) return [];
  const coords = [6, ...steps];
  const centres: [number, number][] = [];
  for (const cy of coords) {
    for (const cx of coords) {
      // The three corners hold finder patterns instead.
      if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) continue;
      centres.push([cx, cy]);
    }
  }
  return centres;
}

function alignmentMask(size: number): (x: number, y: number) => boolean {
  const cells = new Set<number>();
  for (const [cx, cy] of alignmentCentres(size)) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) cells.add((cy + dy) * size + cx + dx);
  }
  return (x, y) => cells.has(y * size + x);
}

function n(value: number): string {
  return Number(value.toFixed(3)).toString();
}

function roundedRect(x: number, y: number, w: number, h: number, r: [number, number, number, number]): string {
  const [tl, tr, br, bl] = r;
  return (
    `M${n(x + tl)} ${n(y)}H${n(x + w - tr)}` +
    (tr ? `A${n(tr)} ${n(tr)} 0 0 1 ${n(x + w)} ${n(y + tr)}` : "") +
    `V${n(y + h - br)}` +
    (br ? `A${n(br)} ${n(br)} 0 0 1 ${n(x + w - br)} ${n(y + h)}` : "") +
    `H${n(x + bl)}` +
    (bl ? `A${n(bl)} ${n(bl)} 0 0 1 ${n(x)} ${n(y + h - bl)}` : "") +
    `V${n(y + tl)}` +
    (tl ? `A${n(tl)} ${n(tl)} 0 0 1 ${n(x + tl)} ${n(y)}` : "") +
    "Z"
  );
}

function circle(cx: number, cy: number, r: number): string {
  return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
}

/** All dark data modules (finder patterns excluded) as one path. */
export function modulesPath(matrix: QrMatrix, shape: ModuleShape, margin = QUIET_ZONE): string {
  const { size, modules } = matrix;
  const dark = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && modules[y][x];
  const parts: string[] = [];
  // Scanners find the small alignment squares by their solid 1:1:1 rings, so
  // with dots or rounded modules they are drawn as whole shapes (see below).
  const isAlignment = shape === "square" ? () => false : alignmentMask(size);
  for (let y = 0; y < size; y++) {
    let x = 0;
    while (x < size) {
      if (!modules[y][x] || isFinder(size, x, y) || isAlignment(x, y)) {
        x += 1;
        continue;
      }
      const px = x + margin;
      const py = y + margin;
      if (shape === "square") {
        // Merge horizontal runs: fewer path segments, no hairlines between modules.
        const start = x;
        while (x < size && modules[y][x] && !isFinder(size, x, y)) x += 1;
        parts.push(`M${start + margin} ${py}h${x - start}v1h-${x - start}z`);
        continue;
      }
      if (shape === "dots") {
        parts.push(circle(px + 0.5, py + 0.5, 0.45));
      } else {
        // Round a corner only where both neighbours on that corner are light,
        // so connected modules flow into each other like one shape.
        const up = dark(x, y - 1);
        const down = dark(x, y + 1);
        const left = dark(x - 1, y);
        const right = dark(x + 1, y);
        const r = 0.5;
        parts.push(
          roundedRect(px, py, 1, 1, [
            !up && !left ? r : 0,
            !up && !right ? r : 0,
            !down && !right ? r : 0,
            !down && !left ? r : 0,
          ]),
        );
      }
      x += 1;
    }
  }
  if (shape !== "square") {
    for (const [cx, cy] of alignmentCentres(size)) {
      // A logo may cover an alignment pattern: then leave it out like the other modules.
      if (!modules[cy][cx]) continue;
      const x = cx - 2 + margin;
      const y = cy - 2 + margin;
      parts.push(roundedRect(x, y, 5, 5, [1.4, 1.4, 1.4, 1.4]) + roundedRect(x + 1, y + 1, 3, 3, [0.8, 0.8, 0.8, 0.8]));
      parts.push(circle(x + 2.5, y + 2.5, 0.6));
    }
  }
  return parts.join("");
}

/** The three finder patterns: outer ring and inner eye, in the chosen corner shape. */
export function findersPath(size: number, shape: CornerShape, margin = QUIET_ZONE): string {
  const origins = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ];
  return origins
    .map(([ox, oy]) => {
      const x = ox + margin;
      const y = oy + margin;
      if (shape === "circle") {
        return circle(x + 3.5, y + 3.5, 3.5) + circle(x + 3.5, y + 3.5, 2.5) + circle(x + 3.5, y + 3.5, 1.5);
      }
      const [outer, inner, eye] = shape === "rounded" ? [2, 1.3, 0.9] : [0, 0, 0];
      return (
        roundedRect(x, y, 7, 7, [outer, outer, outer, outer]) +
        roundedRect(x + 1, y + 1, 5, 5, [inner, inner, inner, inner]) +
        roundedRect(x + 2, y + 2, 3, 3, [eye, eye, eye, eye])
      );
    })
    .join("");
}

export interface StyledLayout {
  width: number;
  height: number;
  /** Side of the code itself with its quiet zone. */
  codeSide: number;
  /** Where a logo goes, in SVG units (quiet zone included). */
  logo: { x: number; y: number; size: number } | null;
}

export function styledLayout(matrix: QrMatrix, style: QrStyle): StyledLayout {
  const codeSide = matrix.size + QUIET_ZONE * 2;
  const band = style.frame ? Math.max(6, Math.round(codeSide * 0.2)) : 0;
  const box = style.logo ? logoBox(matrix) : null;
  return {
    width: codeSide,
    height: codeSide + band,
    codeSide,
    logo: box ? { x: box.x + QUIET_ZONE, y: box.y + QUIET_ZONE, size: box.size } : null,
  };
}

function escapeXml(text: string): string {
  return text.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export interface RenderOptions {
  /** Pixel size written into width/height; the picture itself is vector. */
  pixelWidth?: number;
  /**
   * false leaves an uploaded image out (its light plate stays), so a canvas
   * can draw the image itself. Some browsers block canvas export of SVGs with
   * embedded images.
   */
  embedImage?: boolean;
}

/** The full styled QR picture as an SVG document. */
export function renderStyledSvg(matrix: QrMatrix, input: QrStyle, options: RenderOptions = {}): string {
  const style = parseQrStyle(input);
  const layout = styledLayout(matrix, style);
  const shown = style.logo ? excavate(matrix, logoBox(matrix)) : matrix;
  const { width, height, codeSide } = layout;
  const fg = style.foreground;
  const bg = style.background;
  const px = options.pixelWidth ?? width * 10;
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${px}" height="${n((px * height) / width)}">`,
  ];

  if (style.frame) {
    // Rounded card in the code colour; the code sits on a light panel with its full quiet zone.
    parts.push(`<rect width="${width}" height="${height}" rx="2" fill="${fg}"/>`);
    parts.push(`<path fill="${bg}" d="${roundedRect(0.6, 0.6, width - 1.2, codeSide - 0.6, [1.5, 1.5, 0.4, 0.4])}"/>`);
    const band = height - codeSide;
    const fontSize = Math.min(band * 0.55, (width * 1.5) / Math.max(style.frame.text.length, 6));
    parts.push(
      `<text x="${n(width / 2)}" y="${n(codeSide + band / 2)}" fill="${bg}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${n(fontSize)}" letter-spacing="${n(fontSize * 0.06)}" text-anchor="middle" dominant-baseline="central">${escapeXml(style.frame.text)}</text>`,
    );
  } else {
    parts.push(`<rect width="${width}" height="${height}" fill="${bg}"/>`);
  }

  const crisp = style.modules === "square" ? ` shape-rendering="crispEdges"` : "";
  parts.push(`<path fill="${fg}" fill-rule="evenodd"${crisp} d="${modulesPath(shown, style.modules)}"/>`);
  parts.push(`<path fill="${fg}" fill-rule="evenodd" d="${findersPath(matrix.size, style.corners)}"/>`);

  if (style.logo && layout.logo) {
    const { x, y, size } = layout.logo;
    const pad = size * 0.08;
    if (style.logo.kind === "preset") {
      const icon = PRESET_ICONS[style.logo.id];
      parts.push(`<rect x="${n(x + pad)}" y="${n(y + pad)}" width="${n(size - pad * 2)}" height="${n(size - pad * 2)}" rx="${n(size * 0.22)}" fill="${fg}"/>`);
      const inner = size - pad * 2;
      const scale = (inner * 0.62) / 24;
      const offset = pad + (inner - 24 * scale) / 2;
      parts.push(
        `<g transform="translate(${n(x + offset)} ${n(y + offset)}) scale(${n(scale)})" fill="none" stroke="${bg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon.svg}</g>`,
      );
    } else {
      parts.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" rx="${n(size * 0.18)}" fill="${bg}"/>`);
      if (options.embedImage !== false) {
        const ix = x + pad;
        const is = size - pad * 2;
        parts.push(
          `<image href="${style.logo.dataUrl}" x="${n(ix)}" y="${n(y + pad)}" width="${n(is)}" height="${n(is)}" preserveAspectRatio="xMidYMid meet"/>`,
        );
      }
    }
  }

  parts.push("</svg>");
  return parts.join("");
}

/** Where the uploaded image is drawn inside the logo box (same numbers as the SVG). */
export function imageRect(layout: StyledLayout): { x: number; y: number; size: number } | null {
  if (!layout.logo) return null;
  const pad = layout.logo.size * 0.08;
  return { x: layout.logo.x + pad, y: layout.logo.y + pad, size: layout.logo.size - pad * 2 };
}
