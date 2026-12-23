import Link from "next/link";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { navLinkClass, SiteFooter, SiteHeader, textLinkClass } from "@/app/_components/site-chrome";
import faqCatalog from "@/messages/faq";
import { isManagedPayments } from "@/modules/billing/server";
import { getHref, getMessages } from "@/modules/i18n/server";

export function generateMetadata() {
  return seoMetadata("/faq");
}

export default async function FaqPage() {
  const [t, to] = await Promise.all([getMessages(faqCatalog), getHref()]);
  const { payments } = t.groups;
  // Questions about Link make sense only while Link is the seller (ADR 0014).
  const groups = isManagedPayments()
    ? { ...t.groups, payments: { ...payments, items: [...payments.items, ...t.managedItems] } }
    : t.groups;
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SeoJsonLd path="/faq" />
      <SiteHeader>
        <Link href={to("/help")} className={navLinkClass}>{t.helpLink}</Link>
        <Link href={to("/pricing")} className={navLinkClass}>{t.pricing}</Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-10 px-4 sm:px-6 py-12 sm:py-16">
        <header className="flex flex-col gap-4">
          <h1 data-testid="faq-title" className="font-display text-4xl font-semibold sm:text-5xl">{t.title}</h1>
          <p className="text-lg text-ink-soft">{t.lead}</p>
          <nav aria-label={t.title} className="flex flex-wrap gap-3">
            {Object.entries(groups).map(([id, group]) => (
              <a key={id} href={`#faq-${id}`} className="rounded-control border border-line bg-surface px-4 py-2 font-medium text-evergreen-deep">{group.title}</a>
            ))}
          </nav>
        </header>
        {Object.entries(groups).map(([id, group]) => (
          <section key={id} id={`faq-${id}`} aria-labelledby={`heading-${id}`} className="scroll-mt-4">
            <h2 id={`heading-${id}`} className="mb-4 font-display text-2xl font-semibold">{group.title}</h2>
            <div className="rounded-card border border-line bg-surface px-5 sm:px-7">
              {group.items.map(({ q, a }) => (
                <details key={q} data-testid="faq-question" className="border-b border-line py-4 last:border-b-0">
                  <summary data-testid="faq-summary" className="cursor-pointer rounded-sm text-base leading-snug font-semibold">{q}</summary>
                  <p className="mt-3 leading-relaxed text-ink-soft">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <section className="flex flex-col gap-4 rounded-card bg-evergreen-soft p-5 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-evergreen-deep">{t.moreHelp}</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            <li><Link href={to("/help")} className={textLinkClass}>{t.guides}</Link></li>
            <li><Link href={to("/codex")} className={textLinkClass}>{t.promise}</Link></li>
            <li><Link href={to("/refund-policy")} className={textLinkClass}>{t.refund}</Link></li>
            <li><Link href={to("/privacy")} className={textLinkClass}>{t.privacy}</Link></li>
            <li><Link href={to("/pricing")} className={textLinkClass}>{t.pricing}</Link></li>
            <li><Link href={to("/support")} className={textLinkClass}>{t.support}</Link></li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
