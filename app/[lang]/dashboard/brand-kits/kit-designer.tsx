"use client";

import { useMemo, useState } from "react";
import { applyPreset, createMatrix, DEFAULT_STYLE, getColorIssue, isDefaultStyle, styleEcc, type QrStyle } from "@/modules/qr-render";
import { StylePresets, StyleLogo, StyleMore, StyleFrame } from "@/app/_components/style/code-style-panel";
import { StyledPicture, useScanCheck } from "@/app/_components/style/styled-code";
import { Icon } from "@/app/_components/icon";
import type { BrandKitMessages } from "@/messages/brand-kits";
import type { CodeStyleMessages } from "@/messages/code-style";

export const sample = "HTTPS://LTQR.NET/ABC1234";
const colors = { ink: "#0B2A3B", teal: "#0B6B66", blue: "#1F4FA3", rust: "#A3401B", purple: "#6B3A8C", berry: "#A01F52" } as const;

export function KitDesigner({ t, design, children, qrText = sample, initial = DEFAULT_STYLE }: { t: BrandKitMessages; design: CodeStyleMessages; children: React.ReactNode; qrText?: string; initial?: QrStyle }) {
  const [style, setStyle] = useState<QrStyle>(initial);
  const [uploadError, setUploadError] = useState("");
  const [logoOpen, setLogoOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const ecc = styleEcc(style, "Q");
  const matrix = useMemo(() => createMatrix(qrText, ecc), [qrText, ecc]);
  const scan = useScanCheck(matrix, style, qrText);
  const contrast = getColorIssue(style.foreground, style.background);
  const logo = style.logo;
  const summaryClass = "flex min-h-[54px] cursor-pointer items-center justify-between gap-2 text-[15px] font-medium [&::-webkit-details-marker]:hidden";
  // A problematic row cannot hide the warning; the other rows remain native details.
  return <div className="grid gap-7 min-[860px]:grid-cols-2 min-[860px]:gap-14">
    <input type="hidden" name="style" value={isDefaultStyle(style) ? "" : JSON.stringify(style)} />
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full justify-center rounded-[24px] bg-quiet p-[30px] min-[860px]:p-14">
        <StyledPicture matrix={matrix} style={style} label={design.previewLabel} className="max-w-[150px] rounded-lg min-[860px]:max-w-[260px]" />
      </div>
      <p role="status" className={`flex items-center gap-2 text-center text-[15px] font-medium ${scan === "ok" ? "text-evergreen-deep" : scan === "checking" ? "text-muted" : "text-alert"}`}>
        {scan === "ok" ? <><Icon name="check" />{t.scans}</> : scan ? design.check[scan] : null}
      </p>
    </div>
    <div className="flex min-w-0 flex-col gap-5">
      <StylePresets style={style} onChange={next => { if (!next.logo) setUploadError(""); setStyle(next); }} t={design} kit />
      <fieldset><legend className="mb-2 text-sm font-medium">{t.colour}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(colors).map(([name, value]) => <button key={name} type="button" data-testid={`kit-color-${name}`}
            aria-label={t[`color_${name as keyof typeof colors}`]} aria-pressed={style.foreground.toUpperCase() === value}
            className="size-11 cursor-pointer rounded-full border-2 border-white aria-pressed:ring-2 aria-pressed:ring-ink" style={{ backgroundColor: value }}
            onClick={() => setStyle(s => ({ ...s, foreground: value }))} />)}
        </div>
      </fieldset>
      <div className="border-b border-line">
        <details className="group/row border-t border-line" open={logoOpen || Boolean(uploadError)} onToggle={e => { if (uploadError && !e.currentTarget.open) e.currentTarget.open = true; setLogoOpen(e.currentTarget.open); }}>
          <summary data-testid="kit-logo" className={summaryClass}>{design.logoLegend}<span className="flex min-w-0 items-center gap-1 text-right text-muted [overflow-wrap:anywhere]">{logo?.kind === "image" ? design.yourLogo : logo ? design.icons[logo.id] : design.noLogo}<Icon name="chevron-down" className="transition-transform group-open/row:rotate-180 motion-reduce:transition-none" /></span></summary>
          <div className="pb-4">
            <label className="mb-3 flex min-h-11 items-center gap-3"><input type="checkbox" data-testid="kit-logo-toggle" checked={Boolean(logo)} onChange={e => { setUploadError(""); setStyle(s => e.target.checked ? applyPreset(s, "logo") : ({ ...s, logo: null })); }} className="size-5 accent-ink" />{design.logoLegend}</label>
            {logo && <div className="[&_legend]:sr-only"><StyleLogo style={style} onChange={next => { setUploadError(""); setStyle(next); }} t={design} uploadError={uploadError} setUploadError={setUploadError} /></div>}
          </div>
        </details>
        <details className="group/row border-t border-line">
          <summary data-testid="kit-frame" className={summaryClass}>{design.frameLegend}<span className="flex min-w-0 items-center gap-1 text-right text-muted [overflow-wrap:anywhere]">{style.frame?.text || design.noLogo}<Icon name="chevron-down" className="transition-transform group-open/row:rotate-180 motion-reduce:transition-none" /></span></summary>
          <div className="pb-4 [&_legend]:sr-only"><StyleFrame style={style} onChange={setStyle} t={design} /></div>
        </details>
        <details className="group/row border-t border-line" open={moreOpen || Boolean(contrast)} onToggle={e => { if (contrast && !e.currentTarget.open) e.currentTarget.open = true; setMoreOpen(e.currentTarget.open); }}>
          <summary data-testid="style-more-settings" className={summaryClass}>{design.moreSettings}<Icon name="chevron-down" className="text-muted transition-transform group-open/row:rotate-180 motion-reduce:transition-none" /></summary>
          <div className="flex flex-col gap-6 pb-4"><StyleMore style={style} onChange={setStyle} t={design} /></div>
        </details>
      </div>
      {children}
    </div>
  </div>;
}
