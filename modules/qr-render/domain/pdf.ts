import { QUIET_ZONE, type QrMatrix } from "./matrix.ts";
import { DEFAULT_COLORS, type QrColors } from "./svg.ts";

/**
 * Print-ready PDF of a QR code, drawn as vector squares, so it stays sharp at
 * any size. No fonts, no images, no dependencies: a printer gets exactly the
 * modules and the quiet zone.
 */

export type PrintLayoutId = "a4" | "a5" | "card" | "stickers";

export interface PrintLayout {
  id: PrintLayoutId;
  /** Page size in millimetres. */
  pageWidth: number;
  pageHeight: number;
  /** Side of one code in millimetres, quiet zone included. */
  codeSize: number;
  columns: number;
  rows: number;
}

export const PRINT_LAYOUTS: Record<PrintLayoutId, PrintLayout> = {
  // One large code: posters, shop windows, notices.
  a4: { id: "a4", pageWidth: 210, pageHeight: 297, codeSize: 120, columns: 1, rows: 1 },
  // Table tents and menus.
  a5: { id: "a5", pageWidth: 148, pageHeight: 210, codeSize: 80, columns: 1, rows: 1 },
  // Business card, 85 × 55 mm. 35 mm still scans from arm's length.
  card: { id: "card", pageWidth: 85, pageHeight: 55, codeSize: 35, columns: 1, rows: 1 },
  // Sticker sheet: 12 codes of 50 mm on A4, room to cut between them.
  stickers: { id: "stickers", pageWidth: 210, pageHeight: 297, codeSize: 50, columns: 3, rows: 4 },
};

const POINTS_PER_MM = 72 / 25.4;

function hexToPdfColor(hex: string, fallback: string): string {
  const value = /^#[0-9a-f]{6}$/i.test(hex) ? hex : fallback;
  return [1, 3, 5]
    .map((i) => (Number.parseInt(value.slice(i, i + 2), 16) / 255).toFixed(3))
    .join(" ");
}

function round(value: number): string {
  return (Math.round(value * 1000) / 1000).toString();
}

/** PDF drawing commands for one code with its top-left corner at (left, top) in points. */
function drawCode(matrix: QrMatrix, colors: QrColors, left: number, top: number, side: number, pageHeight: number) {
  const cells = matrix.size + QUIET_ZONE * 2;
  const unit = side / cells;
  const commands = [
    `${hexToPdfColor(colors.background, DEFAULT_COLORS.background)} rg`,
    `${round(left)} ${round(pageHeight - top - side)} ${round(side)} ${round(side)} re f`,
    `${hexToPdfColor(colors.foreground, DEFAULT_COLORS.foreground)} rg`,
  ];
  matrix.modules.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      const start = x;
      while (x < row.length && row[x]) x += 1;
      const px = left + (start + QUIET_ZONE) * unit;
      const py = pageHeight - top - (y + QUIET_ZONE + 1) * unit;
      // A hair of overlap closes the white seams some PDF viewers draw between touching squares.
      commands.push(`${round(px)} ${round(py)} ${round((x - start) * unit)} ${round(unit + 0.01)} re`);
    }
  });
  commands.push("f");
  return commands.join("\n");
}

/** Positions (top-left, in mm) of every code on the page, centred as a grid. */
export function layoutPositions(layout: PrintLayout): { left: number; top: number }[] {
  const gapX = (layout.pageWidth - layout.columns * layout.codeSize) / (layout.columns + 1);
  const gapY = (layout.pageHeight - layout.rows * layout.codeSize) / (layout.rows + 1);
  const positions: { left: number; top: number }[] = [];
  for (let row = 0; row < layout.rows; row++) {
    for (let column = 0; column < layout.columns; column++) {
      positions.push({
        left: gapX + column * (layout.codeSize + gapX),
        top: gapY + row * (layout.codeSize + gapY),
      });
    }
  }
  return positions;
}

export function matrixToPdf(
  matrix: QrMatrix,
  colors: QrColors = DEFAULT_COLORS,
  layout: PrintLayout = PRINT_LAYOUTS.a4,
): Uint8Array<ArrayBuffer> {
  const width = layout.pageWidth * POINTS_PER_MM;
  const height = layout.pageHeight * POINTS_PER_MM;
  const side = layout.codeSize * POINTS_PER_MM;
  const content = layoutPositions(layout)
    .map(({ left, top }) => drawCode(matrix, colors, left * POINTS_PER_MM, top * POINTS_PER_MM, side, height))
    .join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${round(width)} ${round(height)}] /Resources << >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Producer (Lifetime QR Code) >>",
  ];

  // Everything is ASCII, so string length equals byte length for the xref offsets.
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}
