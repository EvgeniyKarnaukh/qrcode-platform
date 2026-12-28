"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState, useRef, useLayoutEffect, type FormEvent } from "react";
import {
  createMatrix,
  DEFAULT_STYLE,
  fitsInCode,
  presetOf,
  renderStyledSvg,
  styleEcc,
} from "@/modules/qr-render";
import type { CodeStyleMessages } from "@/messages/code-style";
import type { GeneratorMessages } from "@/messages/generator";
import { DownloadBar, PrintBar } from "./generator/download-bar";
import { EMPTY_INPUT, getOutcome, KINDS, type GeneratorInput, type Kind } from "./generator/kinds";
import { TypeForm } from "./generator/type-forms";
import { CodeStylePanel } from "./style/code-style-panel";
import { Sheet } from "./account/sheet";
import { Icon } from "./icon";
import { accountQuiet } from "./chrome-classes";
import { Turtle } from "./turtle";
import { ScanCheckNote, StyledPicture, useScanCheck } from "./style/styled-code";

const EXAMPLE = createMatrix("https://example.com", "H");
/** The first picture people see. Drawn into the page itself, it needs no image to load and decode on a slow phone. */
const EXAMPLE_SVG = renderStyledSvg(EXAMPLE, DEFAULT_STYLE, { pixelWidth: 640 });

export function FreeGenerator({
  m,
  styleMessages,
  initialKind = "website",
  heading,
  intro,
  labels,
  createHref = "/create",
  home = false,
  price,
}: {
  /** Price of one permanent code, formatted for the page language. */
  price: string;
  /** /create in the page language. */
  createHref?: string;
  /** The home page: the tortoise moves its paws and watches the typing, the code itself never moves, and the offer has its own block below. */
  home?: boolean;
  m: GeneratorMessages;
  styleMessages: CodeStyleMessages;
  initialKind?: Kind;
  /** Page H1. Landing pages pass their own; the home page uses the default. */
  heading?: string;
  intro: string;
  labels: { design: string; pdfPrint: string; close: string };
}) {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [input, setInput] = useState<GeneratorInput>(EMPTY_INPUT);
  const [style, setStyle] = useState(DEFAULT_STYLE);
  const [kindsOpen, setKindsOpen] = useState(false);
  const [sheet, setSheet] = useState<"design" | "print" | null>(null);
  const fields = useRef<HTMLDivElement>(null);
  const focusField = useRef(false);
  const turtle = useRef<HTMLDivElement>(null);
  const lookAway = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The eyes follow the text while it grows and look ahead again after a pause. */
  const watch = (event: FormEvent<HTMLFormElement>) => {
    const box = turtle.current;
    if (!home || !box || !(event.target instanceof HTMLInputElement)) return;
    box.style.setProperty("--look", `${Math.min(event.target.value.length, 28) * 0.35 - 7}px, -3px`);
    clearTimeout(lookAway.current);
    lookAway.current = setTimeout(() => box.style.removeProperty("--look"), 1_500);
  };
  useLayoutEffect(() => {
    if (focusField.current) {
      focusField.current = false;
      fields.current?.querySelector<HTMLElement>("input, textarea, select")?.focus();
    }
  }, [kind, kindsOpen]);
  const preset = presetOf(style);

  const outcome = getOutcome(kind, input);
  const text = "text" in outcome ? outcome.text : null;
  const ecc = styleEcc(style, "M");
  const tooLong = text !== null && !fitsInCode(text, ecc);
  const deferredText = useDeferredValue(tooLong ? null : text);
  // Checked again here: right after a logo is added, the deferred text is still the old, longer one.
  const matrix = useMemo(
    () => (deferredText && fitsInCode(deferredText, ecc) ? createMatrix(deferredText, ecc) : null),
    [deferredText, ecc],
  );
  const ready = matrix !== null && text !== null && !tooLong;
  const shown = matrix ?? EXAMPLE;
  const scan = useScanCheck(ready ? matrix : null, style, ready ? deferredText : null);
  const issue = "issue" in outcome ? outcome.issue : null;

  const rowClass = "flex min-h-[54px] w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-[17px] font-medium";
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-12 lg:gap-y-4">
      <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-1">
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.02em] text-balance [overflow-wrap:anywhere] lg:text-[58px]">
            {heading ?? m.defaultHeading}
          </h1>
          <p className="text-[17px] text-muted">{intro}</p>
        </div>
        <form className="flex min-w-0 flex-col gap-4 rounded-[20px] bg-white p-4" onInput={watch} onSubmit={(event) => event.preventDefault()} noValidate>
          <fieldset className="min-w-0">
            <legend className="sr-only">{m.kindLegend}</legend>
            <button type="button" data-testid="kind-picker" aria-label={`${m.kindLegend} ${m.kinds[kind]}`} aria-expanded={kindsOpen}
              onClick={() => setKindsOpen(!kindsOpen)} className="inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full bg-quiet px-4 py-2 font-semibold">
              {m.kinds[kind]}<Icon name="chevron-down" className={kindsOpen ? "rotate-180" : ""} />
            </button>
            <div hidden={!kindsOpen} className={kindsOpen ? "mt-3 flex flex-wrap gap-1.5" : "hidden"}>
              {KINDS.map((id) => (
                <button key={id} type="button" data-testid={`kind-${id}`} aria-pressed={kind === id}
                  onClick={() => { focusField.current = true; setKind(id); setKindsOpen(false); }}
                  className="min-h-11 cursor-pointer rounded-full bg-quiet px-3.5 text-[15px] font-medium text-ink aria-pressed:bg-ink aria-pressed:text-white">
                  {m.kinds[id]}
                </button>
              ))}
            </div>
          </fieldset>
          <div ref={fields} className="flex min-w-0 flex-col gap-4">
            <TypeForm compact kind={kind} input={input} onChange={setInput} issue={issue} m={m} />
          </div>
          {tooLong && <p role="alert" data-testid="too-long" className="text-sm text-alert">{style.logo ? m.issues.tooLongLogo : m.issues.tooLong}</p>}
        </form>
      </div>

      <div className="mx-auto flex w-full min-w-0 flex-col items-center gap-3 lg:col-start-2 lg:row-start-1 lg:row-span-3">
        {/* The tortoise is drawn in percent of its parent, so the parent carries the width. */}
        <div ref={turtle} className={`${home ? "turtle-lively" : ""} w-full max-w-[300px] pt-2 lg:max-w-[400px] lg:pt-0`}>
          <Turtle assembleKey={ready && !home ? kind : null} framed={Boolean(style.frame)}>
            {/* Inline only this constant: whatever holds a visitor's text or logo stays an <img>, where nothing can run. */}
            {!ready && style === DEFAULT_STYLE
              ? <div role="img" aria-label={m.preview.exampleCode} dangerouslySetInnerHTML={{ __html: EXAMPLE_SVG }}
                  className="rounded-lg opacity-25 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" />
              : <StyledPicture matrix={shown} style={style} label={ready ? m.preview.yourCode : m.preview.exampleCode}
                  className={`rounded-lg transition-opacity ${ready ? "" : "opacity-25"}`} />}
          </Turtle>
        </div>
        {ready ? <div data-testid="free-scan-warning"><ScanCheckNote state={scan} t={styleMessages} /></div> : <span aria-live="polite" className="sr-only">{m.preview.example}</span>}
        <DownloadBar compact matrix={ready ? matrix : null} style={style} filename={`qr-${kind}`} m={m.download} />
      </div>
      <div className="divide-y divide-line rounded-[16px] bg-white lg:col-start-1 lg:row-start-2">
        <button type="button" data-testid="free-design" aria-haspopup="dialog" className={rowClass} onClick={() => setSheet("design")}>
          <Icon name="design" className="size-[21px] text-evergreen" /><span className="min-w-0 flex-1">{labels.design}</span>
          {preset && <span className="text-right text-[15px] font-normal text-muted">{styleMessages.presets[preset]}</span>}
          <Icon name="chevron-right" className="size-[18px] text-muted" />
        </button>
        <button type="button" data-testid="free-print" aria-haspopup="dialog" className={rowClass} onClick={() => setSheet("print")}>
          <Icon name="print" className="size-[21px] text-evergreen" /><span className="min-w-0 flex-1">{labels.pdfPrint}</span>
          <Icon name="chevron-right" className="size-[18px] text-muted" />
        </button>
      </div>
      {!home && <Link href={createHref} prefetch={false} className="flex items-center gap-3 rounded-[16px] bg-ink px-4 py-[18px] text-white no-underline lg:col-start-1 lg:row-start-3">
        <span className="min-w-0 flex-1"><strong className="block text-[17px] font-semibold">{m.upsell.title}</strong>
          <span className="block text-[15px]">{m.upsell.text.replace("{price}", price)}</span></span>
        <Icon name="chevron-right" />
      </Link>}
      <Sheet open={sheet === "design"} onClose={() => setSheet(null)} label={labels.design} testId="free-design-sheet">
        <div className="sticky -top-7 z-10 flex flex-col items-center gap-2 bg-white pb-3">
          <h2 className="self-start font-display text-[25px] font-semibold">{labels.design}</h2>
          {sheet === "design" && <StyledPicture matrix={shown} style={style} label={styleMessages.previewLabel} maxWidth={140} />}
          {sheet === "design" && ready && <ScanCheckNote state={scan} t={styleMessages} />}
        </div>
        <CodeStylePanel compact pictures={sheet === "design"} style={style} onChange={setStyle} t={styleMessages} />
        <button type="button" className={accountQuiet} data-testid="free-design-close" onClick={() => setSheet(null)}>{labels.close}</button>
      </Sheet>
      <Sheet open={sheet === "print"} onClose={() => setSheet(null)} label={labels.pdfPrint} testId="free-print-sheet">
        <h2 className="font-display text-[25px] font-semibold">{labels.pdfPrint}</h2>
        <PrintBar matrix={ready ? matrix : null} style={style} filename={`qr-${kind}`} m={m.download} />
        <button type="button" className={accountQuiet} data-testid="free-print-close" onClick={() => setSheet(null)}>{labels.close}</button>
      </Sheet>
    </div>
  );
}

export function ShieldIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 flex-none text-evergreen-deep"
    >
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}
