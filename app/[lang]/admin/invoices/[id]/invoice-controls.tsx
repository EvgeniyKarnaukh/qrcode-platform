"use client";
import { useState } from "react";
import { accountPrimary, accountQuiet, accountField, quietLinkClass } from "@/app/_components/chrome-classes";
import { RowMenu } from "@/app/_components/account/row-menu";
import type { AdminInvoiceMessages } from "@/messages/admin-invoices";
import { format } from "@/modules/i18n";
import { ActionSheet } from "../../_lib/action-sheet";
import { markPaidAction, cancelInvoiceAction, refundInvoiceAction, sendReceiptAction } from "../actions";

type Kind = "pay" | "cancel" | "refund";
export function InvoiceControls({ id, number, waiting, paid, printable, emailMissing, refundNote, today, payHelp, t, close }: {
  id: string; number: string; waiting: boolean; paid: boolean; printable: boolean; emailMissing: boolean; refundNote?: string; today: string;
  payHelp: string; t: AdminInvoiceMessages["detail"]; close: string;
}) {
  const [menu, setMenu] = useState(false);
  const [sheet,setSheet] = useState<Kind | null>(null);
  const open = (kind: Kind) => { setMenu(false); setSheet(kind); };
  return <div className="flex flex-col gap-3 print:hidden">
    {emailMissing && <form action={sendReceiptAction} className="flex flex-wrap items-center gap-3"><input type="hidden" name="id" value={id} /><span>{t.emailMissing}</span><button type="submit" className={accountQuiet}>{t.sendEmail}</button></form>}
    <div className="flex flex-wrap items-center gap-3">
      {waiting && <button className={accountPrimary} type="button" data-testid="invoice-pay-open" onClick={() => open("pay")}>{t.markPaid}</button>}
      {printable && <button type="button" className={waiting ? quietLinkClass : accountPrimary} data-testid="receipt-save" onClick={() => window.print()}>{t.print}</button>}
      {(waiting || paid) && <RowMenu open={menu} onOpen={() => setMenu(true)} onClose={() => setMenu(false)} label={format(t.options, { number })} name={number} subtitle={null} closeText={close} testId="invoice-options" actions={waiting ? [{ label: t.cancelTitle, testId: "invoice-cancel-open", danger: true, run: () => open("cancel") }] : [{ label: t.recordRefund, testId: "invoice-refund-open", danger: true, run: () => open("refund") }]} />}
    </div>
    {refundNote !== undefined && <form action={refundInvoiceAction} className="flex flex-wrap items-center gap-3"><input type="hidden" name="id" value={id} /><input type="hidden" name="note" value={refundNote} /><input type="hidden" name="confirm" value="yes" /><span className="text-muted">{t.refundAgain}</span><button className={accountQuiet} type="submit">{t.refundRetry}</button></form>}
    {sheet === "pay" && <ActionSheet open onClose={() => setSheet(null)} title={t.payTitle} action={markPaidAction} testId="admin-sheet" formId="invoice-pay-form" confirm={t.pay} close={close} submitId="invoice-pay">
      <p className="text-muted [overflow-wrap:anywhere]">{payHelp}</p><input type="hidden" name="id" value={id} />
      <label className="flex flex-col gap-1">{t.receivedOn}<input type="date" name="receivedOn" required max={today} defaultValue={today} className={accountField} /></label>
      <label className="flex flex-col gap-1">{t.bankReference}<input name="bankReference" required maxLength={200} className={accountField} /></label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="confirm" value="yes" required className="size-5 shrink-0" />{t.confirm}</label>
    </ActionSheet>}
    {sheet === "cancel" && <ActionSheet open onClose={() => setSheet(null)} title={t.cancelTitle} action={cancelInvoiceAction} testId="admin-sheet" formId="invoice-cancel-form" confirm={t.cancel} close={t.keepInvoice} danger>
      <p className="text-muted">{t.cancelHelp}</p><input type="hidden" name="id" value={id} />
      <label className="flex flex-col gap-1">{t.cancelNote}<input name="note" required maxLength={500} className={accountField} /></label>
    </ActionSheet>}
    {sheet === "refund" && <ActionSheet open onClose={() => setSheet(null)} title={t.refundTitle} action={refundInvoiceAction} testId="admin-sheet" formId="invoice-refund" confirm={t.refund} close={t.keepCodes} danger>
      <p className="text-muted">{t.refundHelp}</p><input type="hidden" name="id" value={id} />
      <label className="flex flex-col gap-1">{t.refundNote}<input name="note" required maxLength={500} className={accountField} /></label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="confirm" value="yes" required className="size-5 shrink-0" />{t.refundConfirm}</label>
    </ActionSheet>}
  </div>;
}
