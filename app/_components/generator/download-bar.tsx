"use client";

import { measure } from "../consent/measurement";
import { Icon } from "../icon";
import { quietLinkClass } from "../chrome-classes";
import { useState } from "react";
import {
  PRINT_LAYOUTS,
  type PrintLayoutId,
  type QrMatrix,
  type QrStyle,
} from "@/modules/qr-render";
import type { GeneratorMessages } from "@/messages/generator";
import { downloadPdf } from "../../_lib/qr-download";
import { downloadStyledPng, downloadStyledSvg, printStyledQr } from "../../_lib/styled-download";

/** The vector PDF draws square modules in the chosen colours; shapes, logo and frame need SVG or print. */
function plainShapes(style: QrStyle): boolean {
  return style.modules === "square" && style.corners === "square" && !style.logo && !style.frame;
}

const LAYOUT_IDS = Object.keys(PRINT_LAYOUTS) as PrintLayoutId[];

const secondary =
  "min-h-12 flex-[1_1_90px] cursor-pointer rounded-control border border-line-strong bg-surface px-4 font-medium text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40";

function downloaded(filename: string, format: string) {
  const kind = /^(?:qr-)(website|wifi|contact|whatsapp|text|email|phone|sms|location)$/.exec(filename)?.[1] ?? (filename.startsWith("gs1-") ? "gs1" : null);
  if (kind) measure("file_download", { kind, format });
}
/** PNG, SVG, vector PDF and print at real size. Disabled until the code is ready. */
export function DownloadBar({
  matrix,
  style,
  filename,
  m,
  compact = false,
}: {
  compact?: boolean;
  matrix: QrMatrix | null;
  style: QrStyle;
  filename: string;
  m: GeneratorMessages["download"];
}) {
  const ready = matrix !== null;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className={compact ? "grid w-full grid-cols-[minmax(0,1fr)_auto] gap-3" : "flex w-full flex-wrap justify-center gap-3"}>
        <button
          type="button"
          disabled={!ready}
          onClick={() => { if (matrix) { void downloadStyledPng(matrix, style, `${filename}.png`); downloaded(filename, "png"); } }}
          data-testid={compact ? "free-download-png" : "download-png"}
          className={compact ? "flex min-h-14 items-center justify-center gap-2 rounded-control bg-evergreen px-3 py-2 font-semibold text-white disabled:opacity-40" : "min-h-13 flex-[1_1_180px] cursor-pointer rounded-control bg-ink px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"}
        >
          {compact && <Icon name="download" />}{m.png}
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => { if (matrix) { downloadStyledSvg(matrix, style, `${filename}.svg`); downloaded(filename, "svg"); } }}
          className={compact ? `${secondary} min-h-14` : secondary}
        >
          {m.svg}
        </button>
      </div>
      {!compact && <PrintBar matrix={matrix} style={style} filename={filename} m={m} />}
    </div>
  );
}

/** Vector PDF and print at a real size, for free and paid codes. Disabled until the code is ready. */
export function PrintBar({
  matrix,
  style,
  filename,
  m,
  hideLabel = false,
  compact = false,
}: {
  matrix: QrMatrix | null;
  style: QrStyle;
  filename: string;
  m: GeneratorMessages["download"];
  /** When a heading next to the list already says what it is. */
  hideLabel?: boolean;
  compact?: boolean;
}) {
  const [layoutId, setLayoutId] = useState<PrintLayoutId>("a4");
  const layout = PRINT_LAYOUTS[layoutId];
  const ready = matrix !== null;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className={compact ? "flex w-full flex-wrap items-center gap-x-6 gap-y-1" : "flex w-full flex-wrap items-end gap-3"}>
        <label className={`flex min-w-0 flex-col gap-1.5 text-sm font-medium ${compact ? "w-full" : "flex-[2_1_200px]"}`}>
          <span className={hideLabel ? "sr-only" : ""}>{m.layoutLabel}</span>
          <select
            value={layoutId}
            onChange={(event) => setLayoutId(event.target.value as PrintLayoutId)}
            className="min-h-12 w-full rounded-control border border-line-strong bg-surface px-3 text-[15px] font-normal text-ink"
          >
            {LAYOUT_IDS.map((id) => (
              <option key={id} value={id}>
                {m.layouts[id]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={!ready}
          data-testid="download-pdf"
          onClick={() => { if (matrix) { downloadPdf(matrix, { foreground: style.foreground, background: style.background }, layout, `${filename}-${layoutId}.pdf`); downloaded(filename, "pdf"); } }}
          className={compact ? quietLinkClass : secondary}
        >
          {compact && <Icon name="download" />}{m.pdf}
        </button>
        <button
          type="button"
          disabled={!ready}
          data-testid="print-qr"
          onClick={() => matrix && printStyledQr(matrix, style, layout, m.printTitle)}
          className={compact ? quietLinkClass : secondary}
        >
          {compact && <Icon name="print" />}{m.print}
        </button>
      </div>
      <span className={compact ? "text-sm text-muted" : "text-center text-xs text-muted"}>
        {plainShapes(style) ? m.formatsNote : m.pdfPlainNote}
      </span>
    </div>
  );
}
