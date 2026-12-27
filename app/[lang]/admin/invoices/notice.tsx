import type { AdminInvoiceMessages } from "@/messages/admin-invoices";

const BAD = ["email-failed", "check-payment", "note-required", "check-refund", "refund-incomplete", "failed"];

export function InvoiceNotice({ value, t }: { value: string | string[] | undefined; t: AdminInvoiceMessages["notices"] }) {
  if (typeof value !== "string" || !Object.hasOwn(t, value)) return null;
  return (
    <p
      role="status"
      data-testid="invoice-notice"
      data-notice={value}
      className={`text-[15px] font-medium print:hidden ${BAD.includes(value) ? "text-alert" : "text-ink"}`}
    >
      {t[value as keyof typeof t]}
    </p>
  );
}
