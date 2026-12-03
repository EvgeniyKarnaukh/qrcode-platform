import {
  DEFAULT_COLORS,
  layoutPositions,
  matrixToPdf,
  matrixToSvg,
  QUIET_ZONE,
  type PrintLayout,
  type QrMatrix,
} from "@/modules/qr-render";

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

export function downloadPdf(matrix: QrMatrix, colors: typeof DEFAULT_COLORS, layout: PrintLayout, filename: string) {
  download(new Blob([matrixToPdf(matrix, colors, layout)], { type: "application/pdf" }), filename);
}

/**
 * Prints the code at its real size in millimetres through a hidden frame, so the
 * page around it never shows up on paper. Takes any SVG, styled codes included.
 */
export function printSvg(svg: string, layout: PrintLayout, title: string) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    frame.remove();
    return;
  }
  const image = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const codes = layoutPositions(layout)
    .map(
      ({ left, top }) =>
        `<img src="${image}" alt="" style="position:absolute;left:${left}mm;top:${top}mm;width:${layout.codeSize}mm;height:${layout.codeSize}mm">`,
    )
    .join("");
  const safeTitle = title.replace(/[<>&"]/g, "");
  doc.open();
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${safeTitle}</title><style>` +
      `@page{size:${layout.pageWidth}mm ${layout.pageHeight}mm;margin:0}` +
      `html,body{margin:0;padding:0}` +
      `.page{position:relative;width:${layout.pageWidth}mm;height:${layout.pageHeight}mm;overflow:hidden}` +
      `img{image-rendering:pixelated}` +
      `</style></head><body><div class="page">${codes}</div></body></html>`,
  );
  doc.close();
  const images = Array.from(doc.images);
  Promise.all(images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined)))).then(() => {
    win.focus();
    win.print();
    // Safari returns from print() before the dialog closes; keep the frame a while.
    setTimeout(() => frame.remove(), 60_000);
  });
}
