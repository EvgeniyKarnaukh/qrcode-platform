"use client";

import { useMemo } from "react";
import { createMatrix, DEFAULT_STYLE, styleEcc, type QrStyle } from "@/modules/qr-render";
import type { GeneratorMessages } from "@/messages/generator";
import { downloadStyledPng, downloadStyledSvg } from "../_lib/styled-download";
import { StyledPicture } from "./style/styled-code";
import { Icon } from "./icon";
import { buttonPrimary, quietLinkClass } from "./chrome-classes";

/**
 * The QR picture of a permanent code and dashboard PNG/SVG downloads.
 * Printed codes use level Q: they survive wear, and the upper-case short link keeps them small.
 * A logo raises it to H.
 */
export function CodePicture({
  text,
  filename,
  style = DEFAULT_STYLE,
  alt,
  m,
}: {
  text: string;
  filename: string;
  style?: QrStyle;
  alt: string;
  m: GeneratorMessages["download"];
  /** Existing dashboard caller uses the compact layout. */
  compact: true;
}) {
  const level = styleEcc(style, "Q");
  const matrix = useMemo(() => createMatrix(text, level), [text, level]);
  return (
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
}
