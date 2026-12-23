import Link from "next/link";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { navLinkClass, SiteFooter, SiteHeader, textLinkClass } from "@/app/_components/site-chrome";
import helpCatalog from "@/messages/help";
import { getHref, getMessages } from "@/modules/i18n/server";
import { HELP_GROUPS } from "./articles";

export function generateMetadata() {
  return seoMetadata("/help");
}

export default async function HelpPage() {
  const [t, to] = await Promise.all([getMessages(helpCatalog), getHref()]);
  const groups = Object.entries(HELP_GROUPS) as [keyof typeof HELP_GROUPS, (typeof HELP_GROUPS)[keyof typeof HELP_GROUPS]][];
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SeoJsonLd path="/help" />
      <SiteHeader>
        <Link href={to("/faq")} className={navLinkClass}>{t.faq}</Link>
        <Link href={to("/support")} className={navLinkClass}>{t.support}</Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1000px] flex-col gap-10 px-4 sm:px-6 py-12 sm:py-16">
        <header className="flex flex-col gap-4">
          <h1 data-testid="help-title" className="font-display text-4xl font-semibold sm:text-5xl">{t.title}</h1>
          <p className="text-lg text-ink-soft">{t.lead}</p>
          <nav aria-label={t.title} className="flex flex-wrap gap-3">
            {groups.map(([group]) => (
              <a key={group} href={`#${group}`} className="rounded-control border border-line bg-surface px-4 py-2 font-medium text-evergreen-deep">{t[group]}</a>
            ))}
          </nav>
        </header>
        {groups.map(([group, slugs]) => (
          <section key={group} id={group} aria-labelledby={`heading-${group}`} className="scroll-mt-4">
            <h2 id={`heading-${group}`} className="mb-4 font-display text-2xl font-semibold">{t[group]}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {slugs.map((slug) => (
                <li key={slug}>
                  <Link data-testid="help-article-link" href={to(`/help/${slug}`)} prefetch={false}
                    className="group flex h-full flex-col gap-2 rounded-card border border-line bg-surface p-5 text-ink no-underline hover:border-evergreen">
                    <span className="font-semibold group-hover:text-evergreen-deep group-hover:underline">{t.articles[slug].title}</span>
                    <span className="text-sm leading-relaxed text-muted">{t.articles[slug].summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-evergreen-soft p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold text-evergreen-deep">{t.moreHelp}</h2>
          <Link href={to("/support")} className={textLinkClass}>{t.support}</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
