import Link from "next/link";
import { seoMetadata } from "@/app/_lib/seo";
import { dublinDate } from "@/modules/billing";
import { getMessages } from "@/modules/i18n/server";
import messages from "@/messages/admin-invoices";
import { accountHeading, quietLinkClass } from "@/app/_components/chrome-classes";
import { AdminPage } from "../../_lib/frame";
import { InvoiceForm } from "../invoice-form";

export function generateMetadata() { return seoMetadata("/admin/invoices/new"); }

export default function NewInvoicePage() {
  return <AdminPage section="invoices">{async () => {
    const t = await getMessages(messages);
    const now = new Date();
    const id = crypto.randomUUID();
    return <>
      <Link href="/admin/invoices" className={quietLinkClass + " -mb-3"}>← {t.detail.back}</Link>
      <h1 className={accountHeading}>{t.newInvoice}</h1>
      <p className="max-w-[560px] text-muted">{t.form.help}</p>
      <InvoiceForm key={id} id={id} today={dublinDate(now)} dueOn={dublinDate(new Date(now.getTime() + 30 * 86_400_000))} t={t.form} groups={t.groups} />
    </>;
  }}</AdminPage>;
}
