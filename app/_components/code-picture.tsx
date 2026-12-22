"use client";

import { useMemo } from "react";
import { createMatrix, DEFAULT_STYLE, styleEcc, type ErrorCorrection, type QrStyle } from "@/modules/qr-render";
import { downloadStyledPng, downloadStyledSvg } from "../_lib/styled-download";
import { StyledPicture } from "./style/styled-code";
import { Turtle } from "./turtle";

/**
 * The QR picture of a permanent code plus PNG and SVG downloads.
 * Printed codes use level Q: they survive wear, and the upper-case short link keeps them small.
 * A logo raises it to H.
 */
export function CodePicture({
  text,
  filename,
  size = 280,
  ecc = "Q",
  style = DEFAULT_STYLE,
  celebrate = false,
}: {
  text: string;
  filename: string;
  size?: number;
  ecc?: ErrorCorrection;
  style?: QrStyle;
  /** Right after purchase: the code is the shell of a happy tortoise. */
  celebrate?: boolean;
}) {
  const level = styleEcc(style, ecc);
  const matrix = useMemo(() => createMatrix(text, level), [text, level]);
  const picture = <StyledPicture matrix={matrix} style={style} label={`QR code for ${text}`} maxWidth={size} className="rounded-lg" />;
  return (
    <div className="flex flex-col items-center gap-4">
      {celebrate ? <Turtle mood="happy">{picture}</Turtle> : picture}
      <div className="flex w-full flex-wrap justify-center gap-3">
        <button
          type="button"
          data-testid="download-png"
          onClick={() => void downloadStyledPng(matrix, style, `${filename}.png`)}
          className="min-h-12 flex-[1_1_140px] cursor-pointer rounded-control bg-ink px-5 font-semibold text-white"
        >
          Download PNG
        </button>
        <button
          type="button"
          data-testid="download-svg"
          onClick={() => downloadStyledSvg(matrix, style, `${filename}.svg`)}
          className="min-h-12 flex-[1_1_100px] cursor-pointer rounded-control border border-line-strong bg-surface px-5 font-medium text-ink"
        >
          SVG
        </button>
      </div>
    </div>
  );
}
