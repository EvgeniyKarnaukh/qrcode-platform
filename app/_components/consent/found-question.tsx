"use client";

import { useState, useTransition } from "react";
import { FOUND_OPTIONS } from "@/modules/marketing";
import type { FoundMessages } from "@/messages/found";
import { answerFound } from "./found-action";

export function FoundQuestion({ sessionId, t, answered }: { sessionId: string; t: FoundMessages; answered: boolean }) {
  const [saved, setSaved] = useState(answered);
  const [busy, start] = useTransition();
  const [failed, setFailed] = useState(false);
  return <section data-testid="found-question" className="mt-4 border-t border-line pt-4 text-left">
    {saved ? <p role="status" data-testid="found-thanks" className="text-sm text-muted">{t.thanks}</p> : <>
      <h2 className="font-semibold">{t.question}</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {FOUND_OPTIONS.map(option => <button key={option} data-testid={"found-" + option} type="button" disabled={busy}
          className="min-h-11 rounded-control bg-quiet px-3 py-2 text-sm font-medium text-ink disabled:opacity-60"
          onClick={() => start(async () => { setFailed(false); try { if (await answerFound(sessionId, option)) setSaved(true); else setFailed(true); } catch { setFailed(true); } })}>{t[option]}</button>)}
      </div>
      {failed && <p role="alert" className="text-sm text-alert">{t.saveFailed}</p>}
    </>}
  </section>;
}
