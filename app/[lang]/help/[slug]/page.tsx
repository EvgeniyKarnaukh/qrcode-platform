import Link from "next/link";
import { notFound } from "next/navigation";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { buttonPrimary, navLinkClass, SiteFooter, SiteHeader, textLinkClass } from "@/app/_components/site-chrome";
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
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SeoJsonLd path={`/help/${slug}`} />
      <SiteHeader>
        <Link href={to("/help")} className={navLinkClass}>{t.title}</Link>
        <Link href={to("/faq")} className={navLinkClass}>{t.faq}</Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[780px] flex-col gap-8 px-4 sm:px-6 py-12 sm:py-16">
        <Link data-testid="help-back" href={to("/help")} className={`w-fit ${textLinkClass}`}>{t.allGuides}</Link>
        <article className="flex flex-col gap-6">
          <header className="flex flex-col gap-3">
            <h1 data-testid="help-article-title" className="font-display text-4xl leading-tight font-semibold sm:text-5xl">{article.title}</h1>
            <p className="text-lg text-ink-soft">{article.summary}</p>
          </header>
          <ol data-testid="help-steps" className="flex list-decimal flex-col gap-4 rounded-card border border-line bg-surface py-6 pr-5 pl-12 text-ink marker:font-bold marker:text-evergreen-deep sm:p-8 sm:pl-14">
            {article.steps.map((step) => <li key={step} className="pl-1 leading-relaxed">{step}</li>)}
          </ol>
          <Link data-testid="help-tool-link" href={to(HELP_ACTIONS[slug])} className={`${buttonPrimary} w-fit`}>{t.openTool}</Link>
        </article>
        <nav aria-label={t.allGuides} className="flex flex-col gap-3 border-t border-line pt-6">
          {related.map((item) => <Link key={item} href={to(`/help/${item}`)} className="w-fit text-evergreen-deep">{t.articles[item].title}</Link>)}
        </nav>
        <section className="rounded-card bg-evergreen-soft p-5 sm:p-6">
          <h2 className="mb-3 font-display text-xl font-semibold text-evergreen-deep">{t.moreHelp}</h2>
          <Link href={to("/support")} className="font-semibold">{t.support}</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
