"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { accountField, accountQuiet, accountDanger, accountHeading } from "@/app/_components/chrome-classes";
import type { AdminMessages } from "@/messages/admin";
import { decideReportAction } from "../actions";

export function ReportHeading({ title, focus }: { title: string; focus: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (focus) ref.current?.focus(); }, [focus, title]);
  return <h1 className={accountHeading} tabIndex={-1} ref={ref}>{title}</h1>;
}

export function Decision({ id, t }: { id: string; t: AdminMessages["panel"] }) {
  const field = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  const [hint, setHint] = useState(false);
  const [pending, start] = useTransition();
  function decide(decision: string) {
    if (lock.current) return;
    if (!field.current?.value.trim()) { setHint(true); field.current?.focus(); return; }
    const form = new FormData();
    form.set("reportId", id); form.set("decision", decision); form.set("note", field.current.value);
    lock.current = true;
    start(async () => { try { await decideReportAction(form); } finally { lock.current = false; } });
  }
  return <form className="flex flex-1 flex-col gap-2" onSubmit={e => e.preventDefault()}>
    <label htmlFor="report-note" className="font-medium">{t.whatChecked}</label>
    <input id="report-note" ref={field} name="note" maxLength={2000} placeholder={t.savedInLog} className={accountField} data-testid="admin-report-note" aria-invalid={hint} aria-describedby={hint ? "report-hint" : undefined} onChange={() => setHint(false)} />
    {hint && <p id="report-hint" data-testid="admin-report-hint" role="alert" className="text-alert">{t.writeFirst}</p>}
    <div className="sticky bottom-0 z-10 mt-auto grid grid-cols-2 gap-2.5 bg-white py-2 sm:static sm:mt-2 sm:max-w-[420px] [&>button]:min-h-14 [&>button]:px-2">
      <button type="button" disabled={pending} className={accountQuiet} data-testid="admin-report-safe" onClick={() => decide("dismiss")}>{t.linkSafe}</button>
      <button type="button" disabled={pending} className={accountDanger} data-testid="admin-report-pause" onClick={() => decide("pause")}>{t.pauseCode}</button>
    </div>
  </form>;
}
