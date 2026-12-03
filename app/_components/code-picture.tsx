"use client";

import { useMemo } from "react";
import { createMatrix, DEFAULT_COLORS, matrixToPath, QUIET_ZONE, type ErrorCorrection } from "@/modules/qr-render";
import { downloadPng, downloadSvg } from "../_lib/qr-download";

/**
 * The QR picture of a permanent code plus PNG and SVG downloads.
 * Printed codes use level Q: they survive wear, and the upper-case short link keeps them small.
 */
export function CodePicture({
  text,
  filename,
  size = 280,
  ecc = "Q",
}: {
  text: string;
  filename: string;
  size?: number;
  ecc?: ErrorCorrection;
}) {
  const matrix = useMemo(() => createMatrix(text, ecc), [text, ecc]);
  const side = matrix.size + QUIET_ZONE * 2;
  const path = useMemo(() => matrixToPath(matrix), [matrix]);
  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        viewBox={`0 0 ${side} ${side}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label={`QR code for ${text}`}
        className="aspect-square w-full rounded-lg"
        style={{ maxWidth: size }}
      >
        <rect width={side} height={side} fill={DEFAULT_COLORS.background} />
        <path d={path} fill={DEFAULT_COLORS.foreground} />
      </svg>
      <div className="flex w-full flex-wrap justify-center gap-3">
        <button
          type="button"
          data-testid="download-png"
          onClick={() => downloadPng(matrix, DEFAULT_COLORS, `${filename}.png`)}
          className="min-h-12 flex-[1_1_140px] cursor-pointer rounded-control bg-ink px-5 font-semibold text-white"
        >
          Download PNG
        </button>
        <button
          type="button"
          data-testid="download-svg"
          onClick={() => downloadSvg(matrix, DEFAULT_COLORS, `${filename}.svg`)}
          className="min-h-12 flex-[1_1_100px] cursor-pointer rounded-control border border-line-strong bg-surface px-5 font-medium text-ink"
        >
          SVG
        </button>
      </div>
    </div>
  );
}
