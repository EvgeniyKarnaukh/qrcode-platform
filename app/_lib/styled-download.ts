import { imageRect, renderStyledSvg, styledLayout, type QrMatrix, type QrStyle } from "@/modules/qr-render";
import { download } from "./qr-download";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image failed to load"));
    img.src = src;
  });
}

/**
 * Draws the styled code on a canvas. The SVG goes in without the uploaded
 * logo (some browsers refuse to export canvases from SVGs with embedded
 * images), then the logo is drawn on top at the same spot.
 */
export async function rasterize(matrix: QrMatrix, style: QrStyle, pixelWidth: number): Promise<HTMLCanvasElement> {
  const layout = styledLayout(matrix, style);
  const svg = renderStyledSvg(matrix, style, { pixelWidth, embedImage: false });
  const canvas = document.createElement("canvas");
  const scale = pixelWidth / layout.width;
  canvas.width = pixelWidth;
  canvas.height = Math.round(layout.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  const picture = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const rect = imageRect(layout);
  if (style.logo?.kind === "image" && rect) {
    const logo = await loadImage(style.logo.dataUrl);
    const fit = Math.min(1, logo.naturalWidth / Math.max(logo.naturalHeight, 1));
    const fitH = Math.min(1, logo.naturalHeight / Math.max(logo.naturalWidth, 1));
    const w = rect.size * fit * scale;
    const h = rect.size * fitH * scale;
    const x = (rect.x + rect.size / 2) * scale - w / 2;
    const y = (rect.y + rect.size / 2) * scale - h / 2;
    ctx.drawImage(logo, x, y, w, h);
  }
  return canvas;
}

/** About 1200 px wide: enough for A4 print. Use SVG for anything bigger. */
export function printWidth(matrix: QrMatrix, style: QrStyle): number {
  const side = styledLayout(matrix, style).width;
  return side * Math.max(8, Math.floor(1200 / side));
}

export async function downloadStyledPng(matrix: QrMatrix, style: QrStyle, filename: string) {
  const canvas = await rasterize(matrix, style, printWidth(matrix, style));
  canvas.toBlob((blob) => blob && download(blob, filename), "image/png");
}

export function downloadStyledSvg(matrix: QrMatrix, style: QrStyle, filename: string) {
  download(new Blob([renderStyledSvg(matrix, style)], { type: "image/svg+xml" }), filename);
}

export type ScanResult = "ok" | "weak" | "fail";

/**
 * Reads the picture back with a real QR decoder, the way a phone would:
 * first sharp, then small and soft, like a camera a step away.
 * "weak" means it reads only when sharp.
 */
export async function scansBack(matrix: QrMatrix, style: QrStyle, expected: string): Promise<ScanResult> {
  const { default: jsQR } = await import("jsqr");
  const reads = async (modulePixels: number) => {
    const width = Math.round(styledLayout(matrix, style).width * modulePixels);
    const canvas = await rasterize(matrix, style, width);
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(data.data, canvas.width, canvas.height)?.data === expected;
  };
  if (!(await reads(8))) return "fail";
  return (await reads(4)) ? "ok" : "weak";
}
