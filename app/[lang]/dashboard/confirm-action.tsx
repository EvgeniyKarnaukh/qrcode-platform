"use client";

import { useEffect, useRef, useState } from "react";
import { buttonSecondary } from "@/app/_components/chrome-classes";

/**
 * A button that asks once before it does something that cannot be undone. The question opens in
 * place, never in a browser dialog, and the focus lands on the safe answer. Put it inside the form
 * of the action, or pass `onYes` where there is no form.
 */
export function ConfirmAction({ label, question, yes, keep, busy, testId, onYes }: {
  label: string; question: string; yes: string; keep: string; busy: boolean; testId: string; onYes?: () => void;
}) {
  const [asking, setAsking] = useState(false);
  // Back to the button once the action has finished, with or without an error.
  const [wasBusy, setWasBusy] = useState(busy);
  if (busy !== wasBusy) {
    setWasBusy(busy);
    if (!busy) setAsking(false);
  }
  const opener = useRef<HTMLButtonElement>(null);
  const safe = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);
  useEffect(() => {
    if (asking) safe.current?.focus();
    else if (wasAsking.current) opener.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  if (!asking) {
    return <button key="ask" ref={opener} data-testid={testId} type="button" disabled={busy} className={buttonSecondary} onClick={() => setAsking(true)}>{label}</button>;
  }
  return <div role="group" aria-label={question} data-testid={`${testId}-question`} className="flex min-w-0 flex-col gap-3 rounded-control bg-alert-soft p-4">
    <p className="break-words text-[15px]">{question}</p>
    <div className="flex flex-wrap gap-2">
      <button key="yes" data-testid={`${testId}-yes`} type={onYes ? "button" : "submit"} disabled={busy} onClick={onYes} className={`${buttonSecondary} border-alert! text-alert!`}>{yes}</button>
      <button key="keep" ref={safe} data-testid={`${testId}-keep`} type="button" disabled={busy} onClick={() => setAsking(false)} className={buttonSecondary}>{keep}</button>
    </div>
  </div>;
}
