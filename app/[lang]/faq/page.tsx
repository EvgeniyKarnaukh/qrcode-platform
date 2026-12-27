import Link from "next/link";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { pageHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { WriteToUs } from "../help/help-rows";
import landing from "@/messages/landing";
import help from "@/messages/help";
import faqCatalog from "@/messages/faq";
import { isManagedPayments } from "@/modules/billing/server";
import { getHref, getMessages } from "@/modules/i18n/server";

export function generateMetadata() {
  return seoMetadata("/faq");
}

export default async function FaqPage() {
  const [t, to, l, h] = await Promise.all([getMessages(faqCatalog), getHref(), getMessages(landing), getMessages(help)]);
  const { payments } = t.groups;
  // Questions about Link make sense only while Link is the seller (ADR 0014).
  const groups = isManagedPayments()
    ? { ...t.groups, payments: { ...payments, items: [...payments.items, ...t.managedItems] } }
    : t.groups;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/faq" />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[824px] flex-col gap-10 px-5 pt-8 pb-12 md:px-8 md:pt-[72px] md:pb-[88px] [overflow-wrap:anywhere]">
        <header className="flex flex-col gap-4">
          <h1 data-testid="faq-title" className={pageHeading}>{l.faqHeading}</h1>
          <p className="text-lg text-ink-soft">{t.lead}</p>
        </header>
        {Object.entries(groups).map(([id, group]) => (
          <section key={id} id={`faq-${id}`} data-testid="faq-group" aria-labelledby={`heading-${id}`} className="scroll-mt-4">
            <h2 id={`heading-${id}`} className="mb-4 font-display text-[26px] font-semibold">{group.title}</h2>
            <div className="min-w-0">
              {group.items.map(({ q, a }) => (
                <details key={q} data-testid="faq-question" className="public-details border-b border-line">
                  <summary data-testid="faq-summary" className="flex min-h-14 cursor-pointer items-center gap-3 py-3 text-[17px] leading-snug font-medium"><span className="min-w-0 flex-1">{q}</span><Icon name="chevron-down" className="details-chevron text-muted" /></summary>
                  <p className="pb-4 leading-relaxed text-muted">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="space-y-4">
          <Link href={to("/help")} className="flex min-h-14 items-center gap-3 border-b border-line text-ink no-underline hover:text-evergreen">
            <Icon name="book" className="text-evergreen" /><span className="flex-1">{t.guides}</span><Icon name="chevron-right" className="text-muted" />
          </Link>
          <WriteToUs href={to("/support")} write={h.write} writeText={h.writeText} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
