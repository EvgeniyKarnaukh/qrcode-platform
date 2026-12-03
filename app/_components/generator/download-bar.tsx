"use client";

import { useState } from "react";
import { matrixToSvg, PRINT_LAYOUTS, type PrintLayoutId, type QrColors, type QrMatrix } from "@/modules/qr-render";
import type { GeneratorMessages } from "@/messages/generator";
import { download, downloadPdf, downloadPng, printSvg } from "../../_lib/qr-download";

const LAYOUT_IDS = Object.keys(PRINT_LAYOUTS) as PrintLayoutId[];

const secondary =
  "min-h-12 flex-[1_1_90px] cursor-pointer rounded-control border border-line-strong bg-surface px-4 font-medium text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40";

/** PNG, SVG, vector PDF and print at real size. Disabled until the code is ready. */
export function DownloadBar({
  matrix,
  colors,
  filename,
  m,
}: {
  matrix: QrMatrix | null;
  colors: QrColors;
  filename: string;
  m: GeneratorMessages["download"];
}) {
  const [layoutId, setLayoutId] = useState<PrintLayoutId>("a4");
  const layout = PRINT_LAYOUTS[layoutId];
  const ready = matrix !== null;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full flex-wrap justify-center gap-3">
        <button
          type="button"
          disabled={!ready}
          onClick={() => matrix && downloadPng(matrix, colors, `${filename}.png`)}
          className="min-h-13 flex-[1_1_160px] cursor-pointer rounded-control bg-ink px-6 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {m.png}
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() =>
            matrix && download(new Blob([matrixToSvg(matrix, colors)], { type: "image/svg+xml" }), `${filename}.svg`)
          }
          className={secondary}
        >
          {m.svg}
        </button>
      </div>
      <div className="flex w-full flex-wrap items-end gap-3">
        <label className="flex flex-[2_1_200px] flex-col gap-1.5 text-sm font-medium">
          {m.layoutLabel}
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
          onClick={() => matrix && downloadPdf(matrix, colors, layout, `${filename}-${layoutId}.pdf`)}
          className={secondary}
        >
          {m.pdf}
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => matrix && printSvg(matrixToSvg(matrix, colors), layout, m.printTitle)}
          className={secondary}
        >
          {m.print}
        </button>
      </div>
      <span className="text-center text-xs text-muted">{m.formatsNote}</span>
    </div>
  );
}
