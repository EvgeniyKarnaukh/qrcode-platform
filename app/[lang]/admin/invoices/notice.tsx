import type { AdminInvoiceMessages } from "@/messages/admin-invoices";

const BAD = ["email-failed", "check-payment", "note-required", "check-refund", "refund-incomplete", "failed"];

export function InvoiceNotice({ value, t }: { value: string | string[] | undefined; t: AdminInvoiceMessages["notices"] }) {
  if (typeof value !== "string" || !Object.hasOwn(t, value)) return null;
  return (
    <p
      role="status"
      data-testid="invoice-notice"
      data-notice={value}
      className={`rounded-control px-4 py-3 font-medium print:hidden ${BAD.includes(value) ? "bg-alert-soft text-alert" : "bg-evergreen-soft text-evergreen-deep"}`}
    >
      {t[value as keyof typeof t]}
    </p>
  );
}
