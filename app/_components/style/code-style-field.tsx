"use client";

import { useMemo, useState } from "react";
import { createMatrix, DEFAULT_STYLE, isDefaultStyle, styleEcc, type QrStyle } from "@/modules/qr-render";
import type { CodeStyleMessages } from "@/messages/code-style";
import { CodeStylePanel } from "./code-style-panel";
import { ScanCheckNote, StyledPicture, useScanCheck } from "./styled-code";

/**
 * Design picker for a permanent code inside a form: preview with a sample
 * short link of the same length, and a hidden field the server action reads.
 */
export function CodeStyleField({
  name,
  sampleText,
  t,
  initial = DEFAULT_STYLE,
  note,
}: {
  name: string;
  /** A short link of the real length, so the preview has the real density. */
  sampleText: string;
  t: CodeStyleMessages;
  initial?: QrStyle;
  note?: string;
}) {
  const [style, setStyle] = useState(initial);
  const ecc = styleEcc(style, "Q");
  const matrix = useMemo(() => createMatrix(sampleText, ecc), [sampleText, ecc]);
  const scan = useScanCheck(matrix, style, sampleText);
  return (
    <div className="grid grid-cols-1 gap-5 sm:gap-6 sm:grid-cols-[1fr_200px]">
      <input type="hidden" name={name} value={isDefaultStyle(style) ? "" : JSON.stringify(style)} />
      <CodeStylePanel style={style} onChange={setStyle} t={t} />
      <div className="flex flex-col items-center gap-2 sm:order-first sm:col-start-2 sm:row-start-1">
        <StyledPicture matrix={matrix} style={style} label={t.previewLabel} maxWidth={200} className="rounded-lg" />
        <ScanCheckNote state={scan} t={t} />
        {note ? <p className="text-center text-xs text-muted">{note}</p> : null}
      </div>
    </div>
  );
}
