"use client";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { Sheet } from "@/app/_components/account/sheet";
import { accountDanger, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";

export function ActionSheet({ open, onClose, title, action, testId, formId, confirm, close, danger, children, submitId }: {
  open: boolean; onClose: () => void; title: string; action: (form: FormData) => Promise<void>; testId: string; formId?: string;
  confirm: string; close: string; danger?: boolean; children: ReactNode; submitId?: string;
}) {
  const [pending, start] = useTransition();
  const lock = useRef(false);
  return <Sheet open={open} onClose={onClose} label={title} testId={testId} busy={pending}>
    <h2 className={accountSheetHeading}>{title}</h2>
    <form data-testid={formId} className="flex flex-col gap-4" onKeyDown={e => { if (e.key === "Enter" && e.target instanceof HTMLInputElement && e.target.type !== "checkbox") e.preventDefault(); }} onSubmit={e => {
      e.preventDefault(); if (lock.current) return;
      const data = new FormData(e.currentTarget); lock.current = true;
      start(async () => { try { await action(data); } finally { lock.current = false; onClose(); } });
    }}>
      {children}
      <button type="submit" className={danger ? accountDanger : accountPrimary} data-testid={submitId ?? "admin-action-confirm"} disabled={pending}>{confirm}</button>
      <button type="button" data-testid="admin-action-close" className={accountQuiet} disabled={pending} onClick={onClose}>{close}</button>
    </form>
  </Sheet>;
}
export function SheetTrigger({ title, label, action, testId, sheetId, confirm, close, danger, children }: {
  title: string; label: string; action: (form: FormData) => Promise<void>; testId: string; sheetId: string; confirm: string; close: string; danger?: boolean; children: ReactNode;
}) {
  const [open,setOpen] = useState(false);
  return <><button type="button" data-testid={testId} className={danger ? accountDanger : accountPrimary} onClick={() => setOpen(true)}>{label}</button>
    {open && <ActionSheet open onClose={() => setOpen(false)} title={title} action={action} testId={sheetId} confirm={confirm} close={close} danger={danger}>{children}</ActionSheet>}</>;
}
