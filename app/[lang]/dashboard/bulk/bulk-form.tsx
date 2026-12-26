"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { format, formatNumber, plural, type Locale } from "@/modules/i18n";
import type { PacksMessages } from "@/messages/packs";
import type { BulkReportMessages } from "@/messages/bulk-report";
import { checkBulk, createBulk, type BulkState } from "./actions";
import { accountPrimary, accountQuiet, accountHeading, accountSheetHeading, accountPair, accountField } from "@/app/_components/chrome-classes";
import { Sheet } from "@/app/_components/account/sheet";
import { Icon } from "@/app/_components/icon";
import { REPORT_NAME_MAX } from "@/app/_lib/bulk-report";

type BulkCopy = BulkReportMessages["bulk"];
const textButton = "inline-flex min-h-11 items-center justify-center gap-1 font-semibold text-evergreen [overflow-wrap:anywhere]";

export function BulkForm({ balance, locale, t, b, close, notAllowed, buyHref, earlier, logo }: {
  balance: number; locale: Locale; t: PacksMessages["bulk"]; b: BulkCopy; close: string; notAllowed: string;
  buyHref?: string; earlier: ReactNode; logo: ReactNode;
}) {
  const [paste, setPaste] = useState(false);
  const [draft, setDraft] = useState("");
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<BulkState["preview"]>();
  const [state, setState] = useState<BulkState>({});
  const [checking, setChecking] = useState(false);
  const [lost, setLost] = useState(false);
  const [making, startMaking] = useTransition();
  const [over, setOver] = useState(false);
  const lock = useRef(false);
  const file = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const pasteButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const busy = checking || making;

  useEffect(() => {
    const stop = (e: DragEvent) => { if (Array.from(e.dataTransfer?.types ?? []).includes("Files")) e.preventDefault(); };
    window.addEventListener("dragover", stop); window.addEventListener("drop", stop);
    return () => { window.removeEventListener("dragover", stop); window.removeEventListener("drop", stop); };
  }, []);
  useEffect(() => { if (preview) heading.current?.focus(); }, [preview]);
  useEffect(() => { if (state.error || lost) errorRef.current?.focus(); }, [state, paste, lost]);

  async function check(value: string, fromPaste: boolean) {
    if (lock.current) return;
    lock.current = true; setChecking(true); setState({});
    try {
      if (new TextEncoder().encode(value).length > 1_000_000) {
        setState({ error: "file-too-big" }); return;
      }
      const form = new FormData(); form.set("list", value);
      const result = await checkBulk(form);
      if (result.preview) { setText(value); setPreview(result.preview); setPaste(false); }
      else { setState(result); if (fromPaste) setPaste(true); }
    } catch { setState({ error: "failed" }); }
    finally { lock.current = false; setChecking(false); }
  }
  async function readFile(selected?: File) {
    if (!selected || lock.current) return;
    if (selected.size > 1_000_000) { setState({ error: "file-too-big" }); return; }
    lock.current = true; setChecking(true); setState({});
    let value: string;
    try { value = await selected.text(); }
    catch { setState({ error: "failed" }); lock.current = false; setChecking(false); return; }
    lock.current = false;
    await check(value, false);
  }
  function make() {
    if (lock.current || !preview) return;
    lock.current = true; setState({});
    const form = new FormData(); form.set("list", text); form.set("lang", locale);
    startMaking(async () => {
      try {
        const result = await createBulk({}, form);
        if (result?.error) { setState(result); lock.current = false; }
      } catch (thrown) {
        // Success arrives here as the redirect to the new list.
        unstable_rethrow(thrown);
        // No answer: the codes may exist and the credits may be taken. The button stays locked, so that a
        // second tap can't pay for the list twice.
        setLost(true);
      }
    });
  }
  const error = lost ? b.lost : errorText(state, t.form, locale, notAllowed);
  const feedback = error && <div ref={errorRef} tabIndex={-1} data-testid="bulk-error" role="alert" className="flex flex-col gap-2 rounded-[14px] bg-alert-soft p-4 text-ink">
    {state.error === "invalid-rows" && <p className="font-semibold">{b.fixTitle}</p>}
    <p>{error}</p>
    {!!state.problems?.length && <ul className="list-disc space-y-1 pl-5 text-[15px]">{state.problems.map(p => <li key={p.line} className="[overflow-wrap:anywhere]">
      {format(p.value ? t.form.rowProblem : t.form.rowProblemEmpty, { line: p.line, value: p.value.slice(0, 80), problem: t.form.destination[p.issue] })}
    </li>)}</ul>}
    {state.error === "not-enough-credits" && buyHref && <Link className="underline" href={buyHref}>{t.buyLink}</Link>}
  </div>;
  if (preview) return <form data-testid="bulk-create-form" className="flex flex-col gap-5" onSubmit={e => { e.preventDefault(); make(); }}>
    <button type="button" className={`${textButton} self-start text-muted`} disabled={busy || lost} data-testid="bulk-other-list" onClick={() => { setPreview(undefined); setState({}); setTimeout(() => choose.current?.focus(), 0); }}><Icon name="chevron-left" />{b.otherList}</button>
    <div data-testid="bulk-check" data-count={preview.count} className="space-y-3">
      <h1 className={`${accountHeading} outline-none!`} tabIndex={-1} ref={heading}>{plural(locale, preview.count, b.checkTitle)}</h1>
      <p className="text-muted">{b.checkText}</p>
    </div>
    <ul className="divide-y divide-line border-y border-line">{preview.rows.map((r, i) => <li key={i} className="py-3 [overflow-wrap:anywhere]">
      <p className="font-medium">{r.name || r.destination.replace(/^https:\/\//, "")}</p>
      {r.name && <p className="text-[15px] text-muted">{r.destination.replace(/^https:\/\//, "")}</p>}
    </li>)}</ul>
    {preview.count > 5 && <p className="text-muted">{format(b.more, { count: formatNumber(locale, preview.count - 5) })}</p>}
    {feedback}
    <button type="submit" data-testid="bulk-make" disabled={busy || lost} className={`${accountPrimary} min-h-14 sm:self-start`}>{making ? t.form.making : plural(locale, preview.count, b.make)}</button>
    <p className="text-muted">{plural(locale, preview.count, b.takes, { balance: formatNumber(locale, preview.balance) })}</p>
  </form>;
  return <div className="space-y-6">
    <div><h1 className={accountHeading}>{t.title}</h1><p className="mt-2 text-muted">{plural(locale, balance, b.balanceShort)}</p></div>
    {!paste && feedback}
    <form data-testid="bulk-create-form" onSubmit={e => e.preventDefault()} className={`flex flex-col items-center gap-3 rounded-[24px] border-2 border-dashed px-5 py-8 text-center sm:py-12 ${over ? "border-evergreen" : "border-[#9fc7c1]"} bg-quiet`}
      onDragOver={e => { e.preventDefault(); if (!busy && matchMedia("(min-width:640px)").matches) setOver(true); }} onDragLeave={e => { if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setOver(false); }}
      onDrop={e => { e.preventDefault(); setOver(false); if (matchMedia("(min-width:640px)").matches) void readFile(e.dataTransfer.files[0]); }}>
      <div aria-hidden="true" className="[&>svg]:size-[76px]">{logo}</div>
      <h2 className="font-display text-[23px] font-semibold leading-tight">{over ? b.dropHere : b.addTitle}</h2><p className="text-muted">{b.addText}</p>
      <input ref={file} type="file" name="file" data-testid="bulk-file" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden onChange={e => { const selected = e.currentTarget.files?.[0]; e.currentTarget.value = ""; void readFile(selected); }} />
      <button ref={choose} type="button" data-testid="bulk-choose" disabled={busy} className={accountPrimary} onClick={() => file.current?.click()}>{checking ? b.checking : b.chooseFile}</button>
      <p role="status" className="sr-only">{checking ? b.checking : ""}</p>
      <button ref={pasteButton} type="button" data-testid="bulk-paste" disabled={busy} onClick={() => { setState({}); setPaste(true); }} className={textButton}>{b.pasteLinks}</button>
    </form>
    {earlier}
    {paste && <Sheet open label={b.pasteTitle} testId="bulk-paste-sheet" busy={busy} opener={pasteButton} onClose={() => setPaste(false)}>
      <h2 className={accountSheetHeading}>{b.pasteTitle}</h2><p>{b.pasteText}</p>
      <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); void check(draft, true); }}>
        <textarea name="list" data-testid="bulk-list" data-sheet-focus aria-label={t.form.listLabel} rows={8} value={draft} onChange={e => setDraft(e.target.value)} placeholder={t.form.placeholder} className="w-full rounded-control border border-line-strong px-4 py-3 font-mono text-[15px]" />
        {feedback}
        <div className={accountPair}><button type="submit" data-testid="bulk-paste-next" disabled={busy} className={accountPrimary}>{checking ? b.checking : b.next}</button><button type="button" disabled={busy} onClick={() => setPaste(false)} className={accountQuiet}>{close}</button></div>
      </form>
    </Sheet>}
  </div>;
}

export function BatchFiles({ count, batch, locale, b, d, close, exportHref, logo }: {
  count: number; batch: string; locale: Locale; b: BulkCopy; d: BulkReportMessages["download"]; close: string; exportHref: string; logo: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [names, setNames] = useState({ project: "", customer: "" });
  const [draft, setDraft] = useState(names);
  return <section data-testid="bulk-ready" data-count={count} className="mx-auto flex max-w-[500px] flex-col items-center gap-4 text-center">
    <div aria-hidden="true" className="[&>svg]:size-[104px]">{logo}</div>
    <h1 className={accountHeading}>{plural(locale, count, b.ready)}</h1><p className="max-w-[420px] text-[17px] text-muted">{b.readyText}</p>
    <form method="get" action={exportHref} className="flex w-full flex-col items-center gap-2">
      <input type="hidden" name="batch" value={batch} /><input type="hidden" name="project" value={names.project} /><input type="hidden" name="customer" value={names.customer} />
      <button type="submit" data-testid="download-batch-zip" className={`${accountPrimary} min-h-14 w-full max-w-[320px]`}>{b.downloadAll}</button>
      <div className="flex flex-wrap justify-center gap-x-7">
      <button type="button" data-testid="bulk-add-names" className={textButton} onClick={() => { setDraft(names); setOpen(true); }}>{b.addNames}</button>
      <button type="submit" name="file" value="report" data-testid="download-batch-report" className={textButton}>{b.onlyReport}</button>
      </div>
    </form>
    {(names.project || names.customer) && <p className="text-[15px] text-muted [overflow-wrap:anywhere]">{[names.project, names.customer].filter(Boolean).join(" · ")}</p>}
    {open && <Sheet open onClose={() => setOpen(false)} label={d.reportTitle} testId="bulk-names-sheet">
      <h2 className={`${accountSheetHeading} text-left`}>{d.reportTitle}</h2><p className="text-left text-muted">{d.reportHelp}</p>
      <form className="flex flex-col gap-4 text-left" onSubmit={e => { e.preventDefault(); setNames(draft); setOpen(false); }}>
        {(["project", "customer"] as const).map(key => <label key={key} className="flex flex-col gap-2 font-medium"><span>{d[key]} <span className="font-normal text-muted">{b.optional}</span></span><input data-testid={`report-${key}`} maxLength={REPORT_NAME_MAX} className={accountField} value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })} /></label>)}
        <div className={accountPair}><button type="submit" data-testid="bulk-names-done" className={accountPrimary}>{b.done}</button><button type="button" className={accountQuiet} onClick={() => setOpen(false)}>{close}</button></div>
      </form>
    </Sheet>}
  </section>;
}

function errorText(state: BulkState, t: PacksMessages["bulk"]["form"], locale: Locale, notAllowed: string): string | null {
  switch (state.error) {
    case "not-allowed": return notAllowed;
    case undefined: return null;
    case "not-enough-credits": return format(t.errors["not-enough-credits"], { needed: state.needed ?? 0, balance: state.balance ?? 0 });
    case "invalid-rows": return plural(locale, state.problemCount ?? 0, t.errors["invalid-rows"]);
    default: return t.errors[state.error];
  }
}
