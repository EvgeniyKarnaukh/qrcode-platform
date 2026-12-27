"use client";

import { useId, useMemo, useState } from "react";
import {
  applyPreset,
  cleanFrameText,
  createMatrix,
  DEFAULT_STYLE,
  FRAME_TEXT_MAX,
  getColorIssue,
  PRESET_ICON_IDS,
  presetOf,
  renderStyledSvg,
  STYLE_PRESETS,
  styledLayout,
  type CornerShape,
  type ModuleShape,
  type QrStyle,
} from "@/modules/qr-render";
import { Icon } from "../icon";
import type { CodeStyleMessages } from "@/messages/code-style";
import { logoFromFile } from "../../_lib/logo-upload";

const SAMPLE = createMatrix("HTTPS://LTQR.NET/QR", "H");

function svgSrc(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** A thumbnail is only looked at, never scanned, so it leaves out the quiet zone and shows the shapes larger. */
function withoutMargin(style: QrStyle): string {
  const { size } = SAMPLE;
  const margin = (styledLayout(SAMPLE, style).codeSide - size) / 2;
  return renderStyledSvg(SAMPLE, style, { pixelWidth: 64 }).replace(/viewBox="[^"]+"/, `viewBox="${margin} ${margin} ${size} ${size}"`);
}

const chip =
  "min-h-11 cursor-pointer rounded-full border border-line-strong bg-surface px-3.5 text-[15px] font-medium text-ink sm:px-4 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white";

function Segmented<T extends string>({
  legend,
  options,
  value,
  labels,
  onChange,
}: {
  legend: string;
  options: readonly T[];
  value: T;
  labels: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)} className={chip}>
            {labels[option]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Design controls for a QR code. Four styles are always visible; colours,
 * shapes and the frame wait under "More settings" so the form stays simple.
 */
export function CodeStylePanel({
  style,
  onChange,
  t,
  compact = false,
  pictures = true,
}: {
  compact?: boolean;
  /** False while the panel waits in a closed sheet: its pictures would be a quarter of the page. */
  pictures?: boolean;
  style: QrStyle;
  onChange: (style: QrStyle) => void;
  t: CodeStyleMessages;
}) {
  const [uploadError, setUploadError] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <StylePresets style={style} onChange={onChange} t={t} pictures={pictures} />
      {style.logo ? <StyleLogo style={style} onChange={onChange} t={t} uploadError={uploadError} setUploadError={setUploadError} /> : null}
      <details className={compact ? "public-details border-t border-line" : "border-t border-line pt-4"}>
        <summary data-testid="style-more-settings" className={compact ? "flex min-h-[54px] cursor-pointer items-center justify-between gap-2 font-medium" : "min-h-7 cursor-pointer font-medium"}>{t.moreSettings}{compact && <Icon name="chevron-down" className="details-chevron text-muted" />}</summary>
        <div className="mt-4 flex flex-col gap-6">
          <StyleMore style={style} onChange={onChange} t={t} />
          <StyleFrame style={style} onChange={onChange} t={t} />
        </div>
      </details>
    </div>
  );
}

type Controls = { style: QrStyle; onChange: (style: QrStyle) => void; t: CodeStyleMessages };

export function StylePresets({ style, onChange, t, kit = false, pictures = true }: Controls & { kit?: boolean; pictures?: boolean }) {
  const preset = presetOf(style);
  const thumbs = useMemo(
    () =>
      !pictures ? null : Object.fromEntries(
        STYLE_PRESETS.map((p) => [
          p,
          svgSrc(withoutMargin({ ...applyPreset(DEFAULT_STYLE, p), logo: p === "logo" ? { kind: "preset", id: "link" } : null })),
        ]),
      ),
    [pictures],
  );

  return (<fieldset>
        <legend className="mb-2.5 text-sm font-medium">{t.styleLegend}</legend>
        <div className="@container">
          <div className={kit ? "grid grid-cols-4 gap-1.5 sm:gap-2" : "grid grid-cols-2 gap-1.5 @min-[280px]:grid-cols-4 sm:gap-2"}>
            {STYLE_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                data-testid={`style-${p}`}
                aria-pressed={preset === p}
                onClick={() => onChange(applyPreset(style, p))}
                className={kit ? "flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-[14px] border-2 border-line bg-surface px-0.5 pt-2 pb-1.5 text-center text-xs font-medium text-ink [overflow-wrap:anywhere] aria-pressed:border-ink sm:text-[13px]" : "flex cursor-pointer flex-col items-center gap-1 rounded-control border border-line-strong bg-surface px-0.5 pt-2 pb-1.5 text-center text-xs font-medium text-ink aria-pressed:border-2 aria-pressed:border-ink sm:text-[13px]"}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG, nothing to optimise */}
                {thumbs && <img src={thumbs[p]} alt="" width={56} height={56} className={kit ? "h-auto w-full max-w-14" : "size-14"} />}
                {t.presets[p]}
              </button>
            ))}
          </div>
        </div>
      </fieldset>);
}

export function StyleLogo({ style, onChange, t, uploadError, setUploadError }: Controls & { uploadError: string; setUploadError: (value: string) => void }) {
  const set = (change: Partial<QrStyle>) => onChange({ ...style, ...change });
  async function upload(file: File | undefined) {
    if (!file) return;
    const result = await logoFromFile(file);
    if (!result.ok) {
      setUploadError(result.issue === "too-big" ? t.uploadTooBig : t.uploadError);
      return;
    }
    setUploadError("");
    set({ logo: { kind: "image", dataUrl: result.dataUrl } });
  }

  return (<fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t.logoLegend}</legend>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-7 sm:gap-2">
            {PRESET_ICON_IDS.map((icon) => (
              <button
                key={icon}
                type="button"
                data-testid={`style-logo-${icon}`}
                title={t.icons[icon]}
                aria-label={t.icons[icon]}
                aria-pressed={style.logo?.kind === "preset" && style.logo.id === icon}
                onClick={() => set({ logo: { kind: "preset", id: icon } })}
                className="flex aspect-square cursor-pointer items-center justify-center rounded-control border border-line-strong bg-surface aria-pressed:border-2 aria-pressed:border-ink"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG */}
                <img src={iconSrc(icon)} alt="" width={36} height={36} className="size-[70%]" />
              </button>
            ))}
            <label
              title={t.uploadLogo}
              className={`flex aspect-square cursor-pointer items-center justify-center rounded-control border border-dashed border-line-strong bg-surface text-2xl text-ink-soft focus-within:outline-3 focus-within:outline-evergreen ${style.logo?.kind === "image" ? "border-2 border-solid border-ink" : ""}`}
            >
              <span className="sr-only">{t.uploadLogo}</span>
              {style.logo?.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element -- user's own logo, already a small PNG
                <img src={style.logo.dataUrl} alt={t.yourLogo} className="max-h-8 max-w-8 object-contain" />
              ) : (
                <span aria-hidden="true">+</span>
              )}
              <input
                type="file"
                data-testid="logo-upload"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="sr-only"
                onChange={(event) => {
                  void upload(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
          </div>
          <span role="status" className={`text-sm ${uploadError ? "text-alert" : "text-muted"}`}>
            {uploadError || `${t.uploadHint} ${t.logoNote}`}
          </span>
        </fieldset>);
}

export function StyleMore({ style, onChange, t }: Controls) {
  const set = (change: Partial<QrStyle>) => onChange({ ...style, ...change });
  const colorIssue = getColorIssue(style.foreground, style.background);
  return <><fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-medium">{t.colours}</legend>
            <div className="flex flex-wrap gap-6">
              <label className="flex min-h-11 items-center gap-3 text-[15px]">
                <input
                  type="color"
                  data-testid="style-foreground"
                  value={style.foreground.toLowerCase()}
                  onChange={(event) => set({ foreground: event.target.value.toUpperCase() })}
                  className="h-11 w-14 cursor-pointer rounded-lg border border-line-strong bg-surface p-1"
                />
                {t.codeColour}
              </label>
              <label className="flex min-h-11 items-center gap-3 text-[15px]">
                <input
                  type="color"
                  data-testid="style-background"
                  value={style.background.toLowerCase()}
                  onChange={(event) => set({ background: event.target.value.toUpperCase() })}
                  className="h-11 w-14 cursor-pointer rounded-lg border border-line-strong bg-surface p-1"
                />
                {t.background}
              </label>
              <button
                type="button"
                onClick={() => set({ foreground: DEFAULT_STYLE.foreground, background: DEFAULT_STYLE.background })}
                className="min-h-11 cursor-pointer px-3 text-[15px] font-medium underline underline-offset-4"
              >
                {t.reset}
              </button>
            </div>
            <p role="status" className={`text-sm ${colorIssue ? "text-alert" : "text-muted"}`}>
              {colorIssue === "low-contrast" ? t.contrastLow : colorIssue === "inverted" ? t.contrastInverted : t.contrastOk}
            </p>
          </fieldset>

          <Segmented<ModuleShape>
            legend={t.shapesLegend}
            options={["square", "rounded", "dots"]}
            value={style.modules}
            labels={t.shapes}
            onChange={(modules) => set({ modules })}
          />
          <Segmented<CornerShape>
            legend={t.cornersLegend}
            options={["square", "rounded", "circle"]}
            value={style.corners}
            labels={t.corners}
            onChange={(corners) => set({ corners })}
          /></>;
}

export function StyleFrame({ style, onChange, t }: Controls) {
  const id = useId();
  const set = (change: Partial<QrStyle>) => onChange({ ...style, ...change });
  return (<fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-medium">{t.frameLegend}</legend>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                data-testid="style-frame-toggle"
                checked={Boolean(style.frame)}
                onChange={(event) => set({ frame: event.target.checked ? { text: t.frameDefault } : null })}
                className="size-5 accent-ink"
              />
              {t.frameToggle}
            </label>
            {style.frame ? (
              <div className="flex flex-col gap-2">
                <label htmlFor={`${id}-frame`} className="text-sm font-medium">
                  {t.frameText}
                </label>
                <input
                  id={`${id}-frame`}
                  data-testid="style-frame-text"
                  maxLength={FRAME_TEXT_MAX}
                  value={style.frame.text}
                  onChange={(event) => set({ frame: { text: event.target.value.slice(0, FRAME_TEXT_MAX) } })}
                  onBlur={() => set({ frame: cleanFrameText(style.frame?.text ?? "") ? { text: cleanFrameText(style.frame?.text ?? "") } : null })}
                  className="min-h-12 w-full rounded-control border border-line-strong bg-surface px-4 text-[17px] text-ink"
                />
              </div>
            ) : null}
          </fieldset>);
}

const iconCache = new Map<string, string>();
function iconSrc(icon: (typeof PRESET_ICON_IDS)[number]): string {
  let src = iconCache.get(icon);
  if (!src) {
    // The icon as it appears in the code: light drawing on a dark plate.
    const svg = renderStyledSvg(SAMPLE, { ...DEFAULT_STYLE, logo: { kind: "preset", id: icon } }, { pixelWidth: 80 });
    const box = styledLayout(SAMPLE, { ...DEFAULT_STYLE, logo: { kind: "preset", id: icon } }).logo;
    const tiny = box ? svg.replace(/viewBox="[^"]+"/, `viewBox="${box.x} ${box.y} ${box.size} ${box.size}"`) : svg;
    src = svgSrc(tiny);
    iconCache.set(icon, src);
  }
  return src;
}
