"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import {
  createMatrix,
  DEFAULT_STYLE,
  fitsInCode,
  styleEcc,
} from "@/modules/qr-render";
import type { CodeStyleMessages } from "@/messages/code-style";
import type { GeneratorMessages } from "@/messages/generator";
import { DownloadBar } from "./generator/download-bar";
import { EMPTY_INPUT, getOutcome, KINDS, type GeneratorInput, type Kind } from "./generator/kinds";
import { TypeForm } from "./generator/type-forms";
import { CodeStylePanel } from "./style/code-style-panel";
import { Turtle } from "./turtle";
import { ScanCheckNote, StyledPicture, useScanCheck } from "./style/styled-code";

const EXAMPLE = createMatrix("https://example.com", "H");

export function FreeGenerator({
  m,
  styleMessages,
  initialKind = "website",
  heading,
  intro,
  createHref = "/create",
  price,
}: {
  /** Price of one permanent code, formatted for the page language. */
  price: string;
  /** /create in the page language. */
  createHref?: string;
  m: GeneratorMessages;
  styleMessages: CodeStyleMessages;
  initialKind?: Kind;
  /** Page H1. Landing pages pass their own; the home page uses the default. */
  heading?: string;
  intro?: string;
}) {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [input, setInput] = useState<GeneratorInput>(EMPTY_INPUT);
  const [style, setStyle] = useState(DEFAULT_STYLE);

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

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:gap-12 lg:grid-cols-2">
      <div className="flex flex-col gap-6 sm:gap-7">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-[34px] font-semibold leading-[1.05] break-words min-[360px]:text-[40px] tracking-[-0.02em] sm:text-[56px]">
            {heading ?? m.defaultHeading}
          </h1>
          <p className="max-w-[520px] text-lg text-muted">{intro ?? m.defaultIntro}</p>
        </div>

        <form
          className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:gap-5 sm:p-6"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 text-sm font-medium">{m.kindLegend}</legend>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {KINDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`kind-${id}`}
                  aria-pressed={kind === id}
                  onClick={() => setKind(id)}
                  className="min-h-11 cursor-pointer rounded-full border border-line-strong bg-surface px-3.5 text-[15px] font-medium text-ink sm:px-4 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {m.kinds[id]}
                </button>
              ))}
            </div>
          </fieldset>

          <TypeForm kind={kind} input={input} onChange={setInput} issue={issue} m={m} />
          {tooLong ? (
            <p role="alert" data-testid="too-long" className="text-sm text-alert">
              {style.logo ? m.issues.tooLongLogo : m.issues.tooLong}
            </p>
          ) : null}

          <div className="border-t border-line pt-4">
            <CodeStylePanel style={style} onChange={setStyle} t={styleMessages} />
          </div>
        </form>
      </div>

      <div className="mx-auto flex w-full max-w-[460px] flex-col items-center gap-4">
        <Turtle className="max-w-[400px]" assembleKey={ready ? kind : null}>
          <StyledPicture
            matrix={shown}
            style={style}
            label={ready ? m.preview.yourCode : m.preview.exampleCode}
            className={`rounded-lg transition-opacity ${ready ? "" : "opacity-25"}`}
          />
        </Turtle>
        {ready ? (
          <ScanCheckNote state={scan} t={styleMessages} />
        ) : (
          <span aria-live="polite" className="text-center text-sm text-muted">
            {m.preview.example}
          </span>
        )}
        <DownloadBar matrix={ready ? matrix : null} style={style} filename={`qr-${kind}`} m={m.download} />
        <div className="flex w-full flex-col gap-3 rounded-[14px] bg-surface p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <ShieldIcon />
            <div className="flex flex-col gap-0.5">
              <strong className="font-semibold text-evergreen-deep">{m.upsell.title}</strong>
              <span className="text-[15px] text-evergreen-ink">{m.upsell.text}</span>
            </div>
          </div>
          <Link
            href={createHref}
            className="flex min-h-12 items-center justify-center rounded-control bg-evergreen px-4 py-2 text-center font-semibold text-white no-underline hover:bg-evergreen-deep"
          >
            {m.upsell.cta.replace("{price}", price)}
          </Link>
        </div>
      </div>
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
