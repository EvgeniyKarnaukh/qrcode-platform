import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { dublinDate } from "@/modules/billing";
import { invoiceBankDetails, listInvoices } from "@/modules/billing/server";
import { format, formatPrice } from "@/modules/i18n";
import { getMessages } from "@/modules/i18n/server";
import invoiceMessages from "@/messages/admin-invoices";
import { AdminPage, cardClass, Pager, pageNumber, tableClass, tableScrollClass } from "../_lib/frame";
import { InvoiceForm } from "./invoice-form";
import { InvoiceNotice } from "./notice";

export function generateMetadata() {
  return seoMetadata("/admin/invoices");
}

const PER_PAGE = 50;
const DAYS_TO_PAY = 30;

export default function AdminInvoicesPage({ searchParams }: PageProps<"/[lang]/admin/invoices">) {
  return (
    <AdminPage section="invoices">
      {async ({ t: admin }) => {
        const [sp, t] = await Promise.all([searchParams, getMessages(invoiceMessages)]);
        const page = pageNumber(sp.page);
        const now = new Date();
        const today = dublinDate(now);
        const dueOn = dublinDate(new Date(now.getTime() + DAYS_TO_PAY * 86_400_000));
        const { invoices, total } = await listInvoices({ today, limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
        const c = t.columns;
        return (
          <>
            <h1 className="font-display text-3xl font-semibold">{t.title}</h1>
            <p className="text-ink-soft">{t.intro}</p>
            <InvoiceNotice value={sp.notice} t={t.notices} />
            {invoiceBankDetails().length === 0 ? (
              <p role="alert" className="rounded-control bg-alert-soft px-4 py-3 font-medium text-alert">
                {t.bankMissing}
              </p>
            ) : null}
            <details className={`${cardClass} group/row`} open={total === 0}>
              <summary className={`${quietLinkClass} w-full list-none [&::-webkit-details-marker]:hidden`} data-testid="invoice-new">
                <Icon name="plus" />{t.form.title}<Icon name="chevron-down" className="ms-auto group-open/row:rotate-180" />
              </summary>
              <p className="my-4 text-sm text-muted">{t.form.help}</p>
              <InvoiceForm id={crypto.randomUUID()} today={today} dueOn={dueOn} t={t.form} />
            </details>
            <p className="text-sm text-muted">{format(t.total, { count: total })}</p>
            {invoices.length === 0 ? (
              <p className="text-muted">{t.empty}</p>
            ) : (
              <div className={tableScrollClass} role="region" aria-label={t.title} tabIndex={0} data-testid="admin-table">
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th>{c.number}</th>
                      <th>{c.issued}</th>
                      <th>{c.customer}</th>
                      <th>{c.codes}</th>
                      <th>{c.amount}</th>
                      <th>{c.due}</th>
                      <th>{c.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((i) => (
                      <tr key={i.orderId} data-testid={`admin-row-${i.orderId}`}>
                        <td className="whitespace-nowrap">
                          <Link href={`/admin/invoices/${i.orderId}`} className={`${quietLinkClass} relative min-h-0! whitespace-nowrap align-middle after:absolute after:-inset-y-2.5 after:inset-x-0`} data-testid="admin-link">{i.number}<Icon name="chevron-right" /></Link>
                        </td>
                        <td className="whitespace-nowrap">{dublinDate(new Date(i.issuedAt))}</td>
                        <td>
                          {i.buyer.name}
                          <span className="block whitespace-nowrap text-sm text-muted" data-testid="admin-invoice-email">{i.buyer.email}</span>
                        </td>
                        <td className="tabular-nums">{i.codes}</td>
                        <td className="whitespace-nowrap tabular-nums">{formatPrice("en", i.total, i.currency.toUpperCase())}</td>
                        <td className="whitespace-nowrap">{i.dueOn}</td>
                        <td className={i.status === "overdue" ? "font-medium text-alert" : undefined}>
                          {t.statuses[i.status]}
                          {i.livemode ? null : <span className="text-sm text-muted"> · {t.test}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={(p) => `/admin/invoices?page=${p}`} t={admin.codes} />
          </>
        );
      }}
    </AdminPage>
  );
}
