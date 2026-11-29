import { DEFAULT_COLORS, matrixToSvg, QUIET_ZONE, type QrMatrix } from "@/modules/qr-render";

export function download(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export function downloadPng(matrix: QrMatrix, colors: typeof DEFAULT_COLORS, filename: string) {
  const side = matrix.size + QUIET_ZONE * 2;
  // Whole pixels per module keep edges sharp; about 1200 px is enough for A4 print.
  const scale = Math.max(8, Math.floor(1200 / side));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = colors.foreground;
  matrix.modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) ctx.fillRect((x + QUIET_ZONE) * scale, (y + QUIET_ZONE) * scale, scale, scale);
    }),
  );
  canvas.toBlob((blob) => blob && download(blob, filename), "image/png");
}

export function downloadSvg(matrix: QrMatrix, colors: typeof DEFAULT_COLORS, filename: string) {
  download(new Blob([matrixToSvg(matrix, colors)], { type: "image/svg+xml" }), filename);
}
