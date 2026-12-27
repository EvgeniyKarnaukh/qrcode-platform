import { seoMetadata } from "@/app/_lib/seo";
import { dublinDate } from "@/modules/billing";
import { invoiceBankDetails, listInvoices } from "@/modules/billing/server";
import { plural } from "@/modules/i18n";
import { getMessages } from "@/modules/i18n/server";
import invoiceMessages from "@/messages/admin-invoices";
import { accountHeading, accountPrimary } from "@/app/_components/chrome-classes";
import { AdminPage, formatWhen, Pager, pageNumber } from "../_lib/frame";
import { AdminList } from "../_lib/list";
import { InvoiceNotice } from "./notice";

export function generateMetadata() { return seoMetadata("/admin/invoices"); }
const PER_PAGE = 50;
export default function AdminInvoicesPage({ searchParams }: PageProps<"/[lang]/admin/invoices">) {
  return <AdminPage section="invoices">{async ({ t: admin }) => {
    const [sp, t] = await Promise.all([searchParams, getMessages(invoiceMessages)]);
    const page = pageNumber(sp.page);
    const { invoices, total } = await listInvoices({ today: dublinDate(new Date()), limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
    return <>
      <h1 className={accountHeading}>{t.title}</h1>
      <InvoiceNotice value={sp.notice} t={t.notices} />
      <p className="text-muted">{t.intro}</p>
      {invoiceBankDetails().length === 0 && <p role="alert" className="rounded-control bg-alert-soft px-4 py-3 font-medium text-alert">{t.bankMissing}</p>}
      {/* A fresh document request gives each new invoice a fresh id rather than restoring a cached form. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/admin/invoices/new" className={accountPrimary + " self-start"} data-testid="invoice-new">{t.newInvoice}</a>
      <p className="text-[15px] text-muted">{plural("en", total, t.invoicesCount)}</p>
      {invoices.length ? <AdminList close={admin.panel.close} rows={invoices.map(i => ({ id: i.orderId, first: i.number, second: `${i.buyer.name} · ${formatWhen(i.issuedAt)}`, right: `${t.statuses[i.status]}${i.livemode ? "" : ` · ${t.test}`}`, tone: i.status === "paid" ? "text-evergreen" : i.status === "overdue" ? "text-alert" : "text-ink", href: `/admin/invoices/${i.orderId}` }))} /> : <p className="text-muted">{t.empty}</p>}
      <Pager page={page} total={total} perPage={PER_PAGE} baseHref={p => `/admin/invoices?page=${p}`} t={admin.codes} />
    </>;
  }}</AdminPage>;
}
