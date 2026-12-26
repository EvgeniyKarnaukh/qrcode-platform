"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createMatrix, styleEcc, type QrStyle } from "@/modules/qr-render";
import type { GeneratorMessages } from "@/messages/generator";
import { downloadStyledPng, downloadStyledSvg } from "@/app/_lib/styled-download";
import { PrintBar } from "@/app/_components/generator/download-bar";
import { StyledPicture } from "@/app/_components/style/styled-code";
import { Turtle } from "@/app/_components/turtle";
import { Sheet } from "@/app/_components/account/sheet";
import { Icon } from "@/app/_components/icon";
import { accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";

type Design = { text: string; style: QrStyle };
export function DonePicture({ text, style, alt }: Design & { alt: string }) {
  const matrix = useMemo(() => createMatrix(text, styleEcc(style, "Q")), [text, style]);
  return <div className="w-[250px] max-w-full sm:w-[290px]"><Turtle mood="happy">
    <div data-testid="done-code-image"><StyledPicture matrix={matrix} style={style} label={alt} /></div>
  </Turtle></div>;
}

export function DoneDownload({ text, style, filename, m, copy, close }: Design & {
  filename: string; m: GeneratorMessages["download"]; copy: { download: string; pngText: string; svgText: string; pdfText: string }; close: string;
}) {
  const matrix = useMemo(() => createMatrix(text, styleEcc(style, "Q")), [text, style]);
  const [view, setView] = useState<"formats" | "print" | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const printHeading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { if (view === "print") printHeading.current?.focus(); }, [view]);
  const rows = [
    { type: "PNG", label: m.png, text: copy.pngText, id: "download-png", action: () => void downloadStyledPng(matrix, style, `${filename}.png`) },
    { type: "SVG", label: m.svg, text: copy.svgText, id: "download-svg", action: () => downloadStyledSvg(matrix, style, `${filename}.svg`) },
    { type: "PDF", label: m.pdf, text: copy.pdfText, id: "done-print", action: () => setView("print") },
  ];
  return <>
    <button ref={opener} data-testid="done-download" data-account-main-button className={`${accountPrimary} min-h-14 w-full max-w-[400px] sm:w-auto sm:min-w-[260px]`} onClick={() => setView("formats")}>{copy.download}</button>
    <Sheet open={view !== null} onClose={() => setView(null)} label={copy.download} opener={opener} testId="done-download-sheet">
      {view === "print" ? <>
        <h2 ref={printHeading} tabIndex={-1} className={accountSheetHeading}>{m.layoutLabel}</h2>
        <PrintBar matrix={matrix} style={style} filename={filename} m={m} compact />
      </> : <>
        <h2 className={accountSheetHeading}>{copy.download}</h2>
        <div className="border-t border-line">{rows.map(row => <button key={row.id} type="button" aria-label={row.label} data-testid={row.id} aria-describedby={`desc-${row.id}`}
          className="flex min-h-[68px] w-full items-center gap-3 border-b border-line py-2 text-left" onClick={row.action}>
          <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold">{row.type}</span><span id={`desc-${row.id}`} className="text-[15px] text-muted">{row.text}</span></span><Icon name="chevron-right" className="text-muted" />
        </button>)}</div>
      </>}
      <button type="button" data-testid="done-download-close" className={accountQuiet} onClick={() => setView(null)}>{close}</button>
    </Sheet>
  </>;
}
