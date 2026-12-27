"use client";
import { useState } from "react";
import { accountDanger, accountField, accountQuiet } from "@/app/_components/chrome-classes";
import { ActionSheet } from "../_lib/action-sheet";
import { answerRequestAction } from "./actions";

/** A button with its confirmation sheet. The hidden fields say which request and which contract. */
export function Answer({ label, title, help, close, fields, danger = false, noteLabel, testId }: {
  label: string; title: string; help: string; close: string; fields: Record<string, string>; danger?: boolean; noteLabel?: string; testId: string;
}) {
  const [open, setOpen] = useState(false);
  return <><button type="button" data-testid={testId} className={danger ? accountDanger : accountQuiet} onClick={() => setOpen(true)}>{label}</button>
    {open && <ActionSheet open onClose={() => setOpen(false)} title={title} action={answerRequestAction} testId="admin-sheet" confirm={label} close={close} danger={danger}>
      <p className="text-muted">{help}</p>
      {Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      {noteLabel && <label className="flex flex-col gap-1">{noteLabel}<input name="note" required maxLength={2000} className={accountField} /></label>}
    </ActionSheet>}</>;
}
