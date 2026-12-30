import Link from "next/link";
import { notFound } from "next/navigation";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { accountHeading, accountPrimary } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { GuideRows, WriteToUs } from "../help-rows";
import helpCatalog, { HELP_SLUGS, isHelpSlug } from "@/messages/help";
import { getHref, getMessages } from "@/modules/i18n/server";
import { HELP_ACTIONS, HELP_GROUPS } from "../articles";

type Props = PageProps<"/[lang]/help/[slug]">;

export function generateStaticParams() {
  return HELP_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (!isHelpSlug(slug)) notFound();
  return seoMetadata(`/help/${slug}`);
}

export default async function HelpArticlePage({ params }: Props) {
  const { slug } = await params;
  if (!isHelpSlug(slug)) notFound();
  const [t, to] = await Promise.all([getMessages(helpCatalog), getHref()]);
  const article = t.articles[slug];
  const related = Object.values(HELP_GROUPS).flatMap((slugs) => {
    const group: readonly string[] = slugs;
    return group.includes(slug) ? slugs.filter((item) => item !== slug) : [];
  });
  const pageGuides = ["make-page", "page-photo", "receive-requests", "connect-crm", "booking-link", "page-after-plan"] as const;
  if ((pageGuides as readonly string[]).includes(slug)) {
    for (const guide of pageGuides) if (guide !== slug && !related.includes(guide)) related.push(guide);
  }
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path={`/help/${slug}`} />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[824px] flex-1 flex-col gap-9 px-5 pt-5 pb-12 sm:px-8 sm:pt-12 sm:pb-16">
        <article className="flex flex-col gap-7">
          <header className="flex flex-col gap-3">
            <Link data-testid="help-back" href={to("/help")}
              className="flex min-h-11 w-fit items-center gap-2 text-base text-muted no-underline hover:text-evergreen">
              <Icon name="chevron-left" className="size-[18px]" />{t.allGuides}
            </Link>
            <h1 data-testid="help-article-title" className={accountHeading}>{article.title}</h1>
            <p className="text-[17px] leading-relaxed text-muted">{article.summary}</p>
          </header>
          <ol data-testid="help-steps" role="list" className="flex flex-col gap-[26px]">
            {article.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-4 text-[18px] leading-[1.55] text-ink [overflow-wrap:anywhere]">
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-evergreen-soft font-display text-[18px] font-semibold text-evergreen-deep">{index + 1}</span>
                <span className="min-w-0 flex-1 pt-1">{step}</span>
              </li>
            ))}
          </ol>
          <Link data-testid="help-tool-link" href={to(HELP_ACTIONS[slug])} className={`${accountPrimary} min-h-14 w-full sm:w-fit`}>{t.openTool}</Link>
        </article>
        <section>
          <h2 className="mb-1 text-[18px] font-semibold">{t.next}</h2>
          <GuideRows testId="help-related-link" guides={related.map(item => ({
            slug: item, href: to(`/help/${item}`), title: t.articles[item].title, summary: t.articles[item].summary,
          }))} />
        </section>
        <WriteToUs href={to("/support")} write={t.write} writeText={t.writeText} />
      </main>
      <SiteFooter />
    </div>
  );
}
