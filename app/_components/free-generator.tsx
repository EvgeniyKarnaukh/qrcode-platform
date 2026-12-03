"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import {
  createMatrix,
  DEFAULT_COLORS,
  getColorIssue,
  matrixToPath,
  MAX_PAYLOAD_BYTES,
  payloadBytes,
  QUIET_ZONE,
} from "@/modules/qr-render";
import type { GeneratorMessages } from "@/messages/generator";
import { site } from "../_lib/site";
import { DownloadBar } from "./generator/download-bar";
import { EMPTY_INPUT, getOutcome, KINDS, type GeneratorInput, type Kind } from "./generator/kinds";
import { TypeForm } from "./generator/type-forms";

const EXAMPLE = createMatrix("https://example.com");

export function FreeGenerator({
  m,
  initialKind = "website",
  heading,
  intro,
}: {
  m: GeneratorMessages;
  initialKind?: Kind;
  /** Page H1. Landing pages pass their own; the home page uses the default. */
  heading?: string;
  intro?: string;
}) {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [input, setInput] = useState<GeneratorInput>(EMPTY_INPUT);
  const [colors, setColors] = useState(DEFAULT_COLORS);

  const outcome = getOutcome(kind, input);
  const text = "text" in outcome ? outcome.text : null;
  const tooLong = text !== null && payloadBytes(text) > MAX_PAYLOAD_BYTES;
  const deferredText = useDeferredValue(tooLong ? null : text);
  const matrix = useMemo(() => (deferredText ? createMatrix(deferredText) : null), [deferredText]);
  const ready = matrix !== null && text !== null && !tooLong;
  const shown = matrix ?? EXAMPLE;
  const path = useMemo(() => matrixToPath(shown), [shown]);
  const side = shown.size + QUIET_ZONE * 2;
  const colorIssue = getColorIssue(colors.foreground, colors.background);
  const issue = "issue" in outcome ? outcome.issue : null;

  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-[40px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[56px]">
            {heading ?? m.defaultHeading}
          </h1>
          <p className="max-w-[520px] text-lg text-muted">{intro ?? m.defaultIntro}</p>
        </div>

        <form
          className="flex flex-col gap-5 rounded-card border border-line bg-surface p-6"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 text-sm font-medium">{m.kindLegend}</legend>
            <div className="flex flex-wrap gap-2">
              {KINDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={kind === id}
                  onClick={() => setKind(id)}
                  className="min-h-11 cursor-pointer rounded-full border border-line-strong bg-surface px-4 text-[15px] font-medium text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {m.kinds[id]}
                </button>
              ))}
            </div>
          </fieldset>

          <TypeForm kind={kind} input={input} onChange={setInput} issue={issue} m={m} />
          {tooLong ? (
            <p role="alert" className="text-sm text-alert">
              {m.issues.tooLong}
            </p>
          ) : null}

          <details className="border-t border-line pt-4">
            <summary className="min-h-7 cursor-pointer font-medium">Colour</summary>
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-wrap gap-6">
                <label className="flex min-h-11 items-center gap-3 text-[15px]">
                  <input
                    type="color"
                    value={colors.foreground}
                    onChange={(event) => setColors({ ...colors, foreground: event.target.value })}
                    className="h-11 w-14 cursor-pointer rounded-lg border border-line-strong bg-surface p-1"
                  />
                  Code colour
                </label>
                <label className="flex min-h-11 items-center gap-3 text-[15px]">
                  <input
                    type="color"
                    value={colors.background}
                    onChange={(event) => setColors({ ...colors, background: event.target.value })}
                    className="h-11 w-14 cursor-pointer rounded-lg border border-line-strong bg-surface p-1"
                  />
                  Background
                </label>
                <button
                  type="button"
                  onClick={() => setColors(DEFAULT_COLORS)}
                  className="min-h-11 cursor-pointer px-3 text-[15px] font-medium underline underline-offset-4"
                >
                  Reset
                </button>
              </div>
              <p role="status" className={`text-sm ${colorIssue ? "text-alert" : "text-muted"}`}>
                {colorIssue === "low-contrast"
                  ? "These colours are too close. Many phones will not scan this code."
                  : colorIssue === "inverted"
                    ? "Light code on a dark background does not scan on many phones. Keep the code darker."
                    : "Keep the code dark on a light background so every phone can scan it."}
              </p>
            </div>
          </details>
        </form>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-[20px] border border-line bg-surface p-6 sm:p-8">
        <svg
          viewBox={`0 0 ${side} ${side}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={ready ? m.preview.yourCode : m.preview.exampleCode}
          className={`aspect-square w-full max-w-[320px] rounded-lg transition-opacity ${ready ? "" : "opacity-25"}`}
        >
          <rect width={side} height={side} fill={colors.background} />
          <path d={path} fill={colors.foreground} />
        </svg>
        <span aria-live="polite" className="text-center text-sm text-muted">
          {ready ? m.preview.ready : m.preview.example}
        </span>
        <DownloadBar matrix={ready ? matrix : null} colors={colors} filename={`qr-${kind}`} m={m.download} />
        <div className="flex w-full flex-col gap-3 rounded-[14px] bg-evergreen-soft p-5">
          <div className="flex items-start gap-3">
            <ShieldIcon />
            <div className="flex flex-col gap-0.5">
              <strong className="font-semibold text-evergreen-deep">{m.upsell.title}</strong>
              <span className="text-[15px] text-evergreen-ink">{m.upsell.text}</span>
            </div>
          </div>
          <Link
            href="/create"
            className="flex min-h-12 items-center justify-center rounded-control bg-evergreen px-4 font-semibold text-white no-underline hover:bg-evergreen-deep"
          >
            {m.upsell.cta.replace("{price}", site.permanentPrice)}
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
