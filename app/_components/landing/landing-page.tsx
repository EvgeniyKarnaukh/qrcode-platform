import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import landingCatalog, { type LandingContent, type LandingMessages, type LandingSlug } from "@/messages/landing";
import generatorCatalog from "@/messages/generator";
import siteMessages from "@/messages/site";
import codeStyle from "@/messages/code-style";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { href } from "@/modules/i18n";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { singlePrice } from "../../_lib/price";
import { FreeGenerator, ShieldIcon } from "../free-generator";
import { isKind } from "../generator/kinds";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { landingPath, LANDING_SLUGS } from "./slugs";

function page(landing: LandingMessages, slug: LandingSlug): LandingContent {
  return landing.pages[slug];
}

export function landingMetadata(slug: LandingSlug): Promise<Metadata> {
  return seoMetadata(`/${slug}`);
}

/** Links to every landing page, grouped. Used on landing pages and the home page. */
export async function LandingDirectory({ current, compact = false }: { current?: LandingSlug; compact?: boolean } = {}) {
  const [landing, to] = await Promise.all([getMessages(landingCatalog), getHref()]);
  const groups: { heading: string; slugs: LandingSlug[] }[] = [
    { heading: landing.typesHeading, slugs: LANDING_SLUGS.filter((slug) => page(landing, slug).group === "type") },
    { heading: landing.usesHeading, slugs: LANDING_SLUGS.filter((slug) => page(landing, slug).group === "use") },
  ];
  if (compact) return <div className="flex flex-col gap-3">
    <p className="text-muted">{landing.directoryIntro}</p>
    {groups.map(group => <div key={group.heading}>
      <h3 className="sr-only">{group.heading}</h3>
      <ul className="grid grid-cols-2 gap-x-4 lg:grid-cols-4">
        {group.slugs.map(slug => <li key={slug}><Link href={to(landingPath(slug))} className="inline-flex min-h-11 items-center text-ink underline underline-offset-4 [overflow-wrap:anywhere]">{page(landing, slug).nav}</Link></li>)}
      </ul>
    </div>)}
  </div>;
  return (
    <div className="flex flex-col gap-10">
      <p className="max-w-[640px] text-muted">{landing.directoryIntro}</p>
      {groups.map((group) => (
        <nav key={group.heading} aria-label={group.heading} className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-semibold">{group.heading}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.slugs.map((slug) => (
              <li key={slug}>
                <Link
                  href={to(landingPath(slug))}
                  aria-current={slug === current ? "page" : undefined}
                  className="flex min-h-12 items-center rounded-control border border-line bg-surface px-4 font-medium text-ink no-underline hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ground"
                >
                  {page(landing, slug).nav}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  );
}

export async function LandingPage({
  slug,
  generator: ownGenerator,
}: {
  slug: LandingSlug;
  /** A page with its own tool. The paid code offer is left out: it would not produce this kind of code. */
  generator?: ReactNode;
}) {
  const [landing, generator, styleMessages, locale, to, copy] = await Promise.all([
    getMessages(landingCatalog),
    getMessages(generatorCatalog),
    getMessages(codeStyle),
    getLocale(),
    getHref(),
    getMessages(siteMessages),
  ]);
  const content = page(landing, slug);
  const price = singlePrice(locale);
  const fill = (text: string) => text.replaceAll("{price}", price);
  const kind = isKind(content.kind) ? content.kind : "website";

  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SeoJsonLd path={`/${slug}`} />
      <SiteHeader />

      <main>
        <section className="bg-aqua-soft">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8 lg:px-[60px] pt-9 sm:pt-14 pb-12 sm:pb-18">
            {ownGenerator ?? (
              <FreeGenerator m={generator} styleMessages={styleMessages} createHref={to("/create")} price={price} initialKind={kind} heading={fill(content.h1)} intro={fill(content.intro)} labels={copy.dashboardUi} />
            )}
          </div>
        </section>

        <section aria-labelledby="steps" className="border-t border-line bg-surface">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-12 px-5 md:px-8 lg:px-[60px] py-12 sm:py-18 lg:grid-cols-[1fr_1fr]">
            <div className="flex flex-col gap-5">
              <h2 id="steps" className="font-display text-[30px] font-semibold sm:text-4xl">
                {landing.stepsHeading}
              </h2>
              <ol className="flex list-decimal flex-col gap-3 pl-6 text-[17px]">
                {content.steps.map((step) => (
                  <li key={step}>{fill(step)}</li>
                ))}
              </ol>
            </div>
            <div className="flex flex-col gap-8">
              {content.sections.map((section) => (
                <div key={section.heading} className="flex flex-col gap-3">
                  <h2 className="font-display text-2xl font-semibold">{fill(section.heading)}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-ink-soft">
                      {fill(paragraph)}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {ownGenerator ? null : (
          <section className="border-t border-line">
            <div className="mx-auto max-w-[1200px] px-5 md:px-8 lg:px-[60px] py-9 sm:py-14">
              <div className="flex flex-col gap-4 rounded-card border-2 border-evergreen bg-surface p-5 sm:p-7 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <ShieldIcon />
                  <div className="flex flex-col gap-1">
                    <strong className="text-lg font-semibold">{landing.permanent.title}</strong>
                    <span className="max-w-[640px] text-muted">{landing.permanent.text}</span>
                  </div>
                </div>
                <Link
                  href={href(locale, "/create")}
                  className="inline-flex min-h-12 flex-none items-center justify-center rounded-control bg-evergreen px-5 py-2 text-center font-semibold text-white no-underline hover:bg-evergreen-deep"
                >
                  {fill(landing.permanent.cta)}
                </Link>
              </div>
            </div>
          </section>
        )}

        <section aria-labelledby="faq-title" className="border-t border-line bg-surface">
          <div className="mx-auto flex max-w-[800px] flex-col gap-4 px-5 md:px-8 lg:px-[60px] py-12 sm:py-18">
            <h2 id="faq-title" className="mb-2 font-display text-[30px] font-semibold sm:text-4xl">
              {landing.faqHeading}
            </h2>
            {content.faq.map((item) => (
              <details key={item.q} className="border-b border-line py-4">
                <summary className="cursor-pointer text-[17px] font-semibold">{fill(item.q)}</summary>
                <p className="mt-3 text-muted">{fill(item.a)}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8 lg:px-[60px] py-12 sm:py-18">
            <LandingDirectory current={slug} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
