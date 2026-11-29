import { QUIET_ZONE, type QrMatrix } from "./matrix.ts";

export interface QrColors {
  foreground: string;
  background: string;
}

export const DEFAULT_COLORS: QrColors = { foreground: "#141B2B", background: "#FFFFFF" };

/** One path for all dark modules, merging horizontal runs. Coordinates include the quiet zone. */
export function matrixToPath(matrix: QrMatrix, margin = QUIET_ZONE): string {
  const parts: string[] = [];
  matrix.modules.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      const start = x;
      while (x < row.length && row[x]) x += 1;
      parts.push(`M${start + margin} ${y + margin}h${x - start}v1h-${x - start}z`);
    }
  });
  return parts.join("");
}

const HEX = /^#[0-9a-f]{6}$/i;

export function matrixToSvg(matrix: QrMatrix, colors: QrColors = DEFAULT_COLORS, margin = QUIET_ZONE): string {
  const fg = HEX.test(colors.foreground) ? colors.foreground : DEFAULT_COLORS.foreground;
  const bg = HEX.test(colors.background) ? colors.background : DEFAULT_COLORS.background;
  const side = matrix.size + margin * 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side * 10}" height="${side * 10}" shape-rendering="crispEdges">` +
    `<rect width="${side}" height="${side}" fill="${bg}"/>` +
    `<path fill="${fg}" d="${matrixToPath(matrix, margin)}"/>` +
    `</svg>`
  );
}
