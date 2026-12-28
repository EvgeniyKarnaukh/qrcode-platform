"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { getDestinationIssue, normalizeHttpUrl } from "@/modules/codes";
import { buildDigitalLink, type DigitalLinkInput, type DigitalLinkIssue } from "@/modules/gs1";
import { createMatrix, DEFAULT_STYLE, fitsInCode, styleEcc } from "@/modules/qr-render";
import type { CodeStyleMessages } from "@/messages/code-style";
import type { GeneratorMessages } from "@/messages/generator";
import type { Gs1Messages } from "@/messages/gs1";
import { CodeStylePanel } from "../style/code-style-panel";
import { ScanCheckNote, StyledPicture, useScanCheck } from "../style/styled-code";
import { Turtle } from "../turtle";
import { DownloadBar } from "./download-bar";
import { Field, inputClass } from "./type-forms";

const gs1InputClass = `${inputClass} min-w-0 border-[1.5px]`;

const EXAMPLE = createMatrix("https://example.com/01/09520123456788", "M");
const EMPTY: DigitalLinkInput = { website: "", gtin: "", batch: "", serial: "", expiry: "" };

/** Free static codes with a GS1 Digital Link on the brand's own domain. Nothing passes through our servers. */
export function Gs1Generator({
  t,
  m,
  styleMessages,
  heading,
  intro,
}: {
  t: Gs1Messages;
  m: GeneratorMessages;
  styleMessages: CodeStyleMessages;
  heading: string;
  intro: string;
}) {
  const [input, setInput] = useState(EMPTY);
  const [style, setStyle] = useState(DEFAULT_STYLE);
  // A half-typed number or address is not a mistake yet: errors wait until the field is left.
  const [left, setLeft] = useState<{ website?: boolean; gtin?: boolean }>({});
  const set = (key: keyof DigitalLinkInput) => (event: { target: { value: string } }) =>
    setInput({ ...input, [key]: event.target.value });

  const websiteIssue = getDestinationIssue(input.website);
  const result = buildDigitalLink({ ...input, website: normalizeHttpUrl(input.website) });
  const issue = result.ok ? null : result.issue;
  const url = result.ok && !websiteIssue ? result.url : null;

  const deferredUrl = useDeferredValue(url);
  const ecc = styleEcc(style, "M");
  const matrix = useMemo(() => (deferredUrl && fitsInCode(deferredUrl, ecc) ? createMatrix(deferredUrl, ecc) : null), [deferredUrl, ecc]);
  const ready = matrix !== null && url !== null;
  const scan = useScanCheck(ready ? matrix : null, style, ready ? deferredUrl : null);

  const errorFor = (wanted: DigitalLinkIssue) =>
    issue === wanted && wanted in t.issues ? t.issues[wanted as keyof Gs1Messages["issues"]] : undefined;
  // The website is checked on its own, so its error shows even while the product number is empty.
  const websiteError = !left.website || !input.website.trim() ? undefined
    : websiteIssue ? m.issues.url[websiteIssue as keyof GeneratorMessages["issues"]["url"]]
    : hasOnlyDomain(input.website) ? undefined
    : t.issues["website-not-domain"];
  const gtinError = left.gtin
    ? errorFor("gtin-length") ?? errorFor("gtin-check-digit") ?? errorFor("gtin-restricted")
    : undefined;

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:gap-12 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-6 sm:gap-7">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-[34px] font-semibold leading-[1.05] break-words min-[360px]:text-[40px] tracking-[-0.02em] sm:text-[56px]">{heading}</h1>
          <p className="max-w-[520px] text-lg text-muted">{intro}</p>
        </div>

        <form
          className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:gap-5 sm:p-6"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <Field label={t.gtin.label} hint={t.gtin.hint} error={gtinError}>
            {(props) => (
              <input
                {...props}
                data-testid="gs1-gtin"
                inputMode="numeric"
                autoComplete="off"
                placeholder={t.gtin.placeholder}
                value={input.gtin}
                onChange={set("gtin")}
                onBlur={() => setLeft({ ...left, gtin: true })}
                className={gs1InputClass}
              />
            )}
          </Field>
          <Field label={t.website.label} hint={t.website.hint} error={websiteError}>
            {(props) => (
              <input
                {...props}
                data-testid="gs1-website"
                type="url"
                inputMode="url"
                autoComplete="url"
                spellCheck={false}
                placeholder={t.website.placeholder}
                value={input.website}
                onChange={set("website")}
                onBlur={() => setLeft({ ...left, website: true })}
                className={gs1InputClass}
              />
            )}
          </Field>

          <details className="border-t border-line pt-4">
            <summary data-testid="gs1-more" className="min-h-11 cursor-pointer content-center font-medium">
              {t.more}
            </summary>
            <div className="mt-3 flex flex-col gap-5">
              <p className="text-sm text-muted">{t.moreHint}</p>
              <Field label={t.batch.label} error={errorFor("batch-invalid")}>
                {(props) => (
                  <input {...props} data-testid="gs1-batch" autoComplete="off" spellCheck={false} placeholder={t.batch.placeholder} value={input.batch} onChange={set("batch")} className={gs1InputClass} />
                )}
              </Field>
              <Field label={t.serial.label} error={errorFor("serial-invalid")}>
                {(props) => (
                  <input {...props} data-testid="gs1-serial" autoComplete="off" spellCheck={false} placeholder={t.serial.placeholder} value={input.serial} onChange={set("serial")} className={gs1InputClass} />
                )}
              </Field>
              <Field label={t.expiry.label} error={errorFor("expiry-invalid")}>
                {(props) => (
                  <input {...props} data-testid="gs1-expiry" type="date" min="2000-01-01" max="2099-12-31" value={input.expiry} onChange={set("expiry")} className={gs1InputClass} />
                )}
              </Field>
            </div>
          </details>

          <div className="border-t border-line pt-4">
            <CodeStylePanel style={style} onChange={setStyle} t={styleMessages} />
          </div>
        </form>
      </div>

      <div className="mx-auto flex w-full max-w-[460px] min-w-0 flex-col items-center gap-4">
        <Turtle className="max-w-[400px]" framed={Boolean(style.frame)} assembleKey={ready ? "gs1" : null}>
          <StyledPicture
            matrix={matrix ?? EXAMPLE}
            style={style}
            label={ready ? m.preview.yourCode : m.preview.exampleCode}
            className={`rounded-lg transition-opacity ${ready ? "" : "opacity-25"}`}
          />
        </Turtle>
        {ready ? (
          <ScanCheckNote state={scan} t={styleMessages} />
        ) : (
          <span aria-live="polite" className="text-center text-sm text-muted">{m.preview.example}</span>
        )}
        {url ? (
          <div className="flex w-full flex-col gap-1 rounded-control bg-surface p-4">
            <span className="text-sm font-medium">{t.resultLabel}</span>
            <span data-testid="gs1-link" className="break-all font-mono text-[15px]">{url}</span>
            <a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center self-start font-medium text-evergreen-deep underline">
              {t.openLink}
            </a>
          </div>
        ) : null}
        <DownloadBar matrix={ready ? matrix : null} style={style} filename={result.ok ? `gs1-${result.gtin14}` : "gs1"} m={m.download} />
        <div className="flex w-full flex-col gap-0.5 rounded-[14px] bg-surface p-4 sm:p-5">
          <strong className="font-semibold text-evergreen-deep">{t.serverNote.title}</strong>
          <span className="text-[15px] text-evergreen-ink">{t.serverNote.text}</span>
        </div>
      </div>
    </div>
  );
}

/** A valid sample number, to ask the builder about the website alone. */
function hasOnlyDomain(website: string): boolean {
  return buildDigitalLink({ ...EMPTY, gtin: "9520123456788", website: normalizeHttpUrl(website) }).ok;
}
