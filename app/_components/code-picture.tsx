"use client";

import { useMemo } from "react";
import { createMatrix, DEFAULT_STYLE, styleEcc, type ErrorCorrection, type QrStyle } from "@/modules/qr-render";
import type { GeneratorMessages } from "@/messages/generator";
import { downloadStyledPng, downloadStyledSvg } from "../_lib/styled-download";
import { PrintBar } from "./generator/download-bar";
import { StyledPicture } from "./style/styled-code";
import { Icon } from "./icon";
import { buttonPrimary, quietLinkClass } from "./chrome-classes";
import { Turtle } from "./turtle";

/**
 * The QR picture of a permanent code plus its downloads: PNG, SVG, PDF and print.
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
  alt,
  m,
  foldPrint = false,
  compact = false,
  compactActions = false,
}: {
  text: string;
  filename: string;
  size?: number;
  ecc?: ErrorCorrection;
  style?: QrStyle;
  /** Right after purchase: the code is the shell of a happy tortoise. */
  celebrate?: boolean;
  /** Texts in the page language, from the server parent. */
  alt: string;
  m: GeneratorMessages["download"];
  /** In a list of codes the print sizes wait behind one line. */
  foldPrint?: boolean;
  /** Dashboard: responsive size, compact download actions; print lives in its own row. */
  compact?: boolean;
  /** Purchase result keeps the large picture and all print controls. */
  compactActions?: boolean;
}) {
  const level = styleEcc(style, ecc);
  const matrix = useMemo(() => createMatrix(text, level), [text, level]);
  const picture = <StyledPicture matrix={matrix} style={style} label={alt} maxWidth={size} className="rounded-lg" />;
  if (compact) return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <div data-testid="compact-qr" className="w-full max-w-[300px] sm:max-w-[180px]">
        <StyledPicture matrix={matrix} style={style} label={alt} maxWidth={300} className="rounded-lg" />
      </div>
      <div className="flex w-full flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:flex-col sm:flex-nowrap">
        <button type="button" data-testid="download-png" onClick={() => void downloadStyledPng(matrix, style, `${filename}.png`)}
          className={`${buttonPrimary} min-h-12! min-w-0 flex-1 sm:w-full sm:flex-none gap-2 px-3! break-words`}><Icon name="download" />{m.png}</button>
        <button type="button" data-testid="download-svg" onClick={() => downloadStyledSvg(matrix, style, `${filename}.svg`)}
          className={quietLinkClass}><Icon name="download" />{m.svg}</button>
      </div>
    </div>
  );
  return (
    <div className="flex flex-col items-center gap-4">
      {celebrate ? <Turtle mood="happy">{picture}</Turtle> : picture}
      <div className="flex w-full flex-wrap justify-center gap-3">
        <button
          type="button"
          data-testid="download-png"
          onClick={() => void downloadStyledPng(matrix, style, `${filename}.png`)}
          className={compactActions ? `${buttonPrimary} flex-[1_1_180px] gap-2` : "min-h-12 flex-[1_1_180px] cursor-pointer rounded-control bg-ink px-4 py-2 font-semibold text-white"}
        >
          {compactActions && <Icon name="download" />}{m.png}
        </button>
        <button
          type="button"
          data-testid="download-svg"
          onClick={() => downloadStyledSvg(matrix, style, `${filename}.svg`)}
          className={compactActions ? quietLinkClass : "min-h-12 flex-[1_1_100px] cursor-pointer rounded-control border border-line-strong bg-surface px-5 font-medium text-ink"}
        >
          {compactActions && <Icon name="download" />}{m.svg}
        </button>
      </div>
      {foldPrint ? (
        <details className="w-full">
          <summary data-testid="print-sizes" className="min-h-11 cursor-pointer content-center text-[15px] font-medium">{m.layoutLabel}</summary>
          <div className="mt-2">
            <PrintBar matrix={matrix} style={style} filename={filename} m={m} hideLabel />
          </div>
        </details>
      ) : (
        <PrintBar matrix={matrix} style={style} filename={filename} m={m} compact={compactActions} />
      )}
    </div>
  );
}
