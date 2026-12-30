import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import landingCatalog, { type LandingContent, type LandingMessages, type LandingSlug } from "@/messages/landing";
import generatorCatalog from "@/messages/generator";
import siteMessages from "@/messages/site";
import codeStyle from "@/messages/code-style";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { singlePrice } from "../../_lib/price";
import { FreeGenerator } from "../free-generator";
import { HeroWaves } from "../home/art";
import { PermanentOffer } from "../home/offer";
import { Icon } from "../icon";
import { isKind } from "../generator/kinds";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { PageHero } from "./page-hero";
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
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <nav key={group.heading} aria-label={group.heading} className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">{group.heading}</h2>
          <ul className="grid grid-cols-2 gap-x-4 lg:grid-cols-4">
            {group.slugs.map((slug) => (
              <li key={slug}>
                <Link
                  href={to(landingPath(slug))}
                  prefetch={false}
                  aria-current={slug === current ? "page" : undefined}
                  data-testid={`landing-link-${slug}`}
                  className="flex min-h-11 items-center text-ink underline underline-offset-4 [overflow-wrap:anywhere] aria-[current=page]:font-semibold aria-[current=page]:no-underline"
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
  const [landing, generator, styleMessages, locale, copy] = await Promise.all([
    getMessages(landingCatalog),
    getMessages(generatorCatalog),
    getMessages(codeStyle),
    getLocale(),
    getMessages(siteMessages),
  ]);
  const content = page(landing, slug);
  const price = singlePrice(locale);
  const fill = (text: string) => text.replaceAll("{price}", price);
  const hosted = content.kind === "page";
  const kind = isKind(content.kind) ? content.kind : "website";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path={`/${slug}`} />
      <SiteHeader />

      <main>
        <section className="relative isolate overflow-hidden bg-aqua-soft">
          {!ownGenerator && <HeroWaves />}
          <div className={`mx-auto max-w-[1200px] px-5 md:px-8 pt-8 lg:px-[60px] lg:pt-16 ${ownGenerator || hosted ? "pb-7 lg:pb-[76px]" : "pb-24 lg:pb-[150px]"}`}>
            {hosted ? <PageHero content={content} slug={slug} locale={locale} /> : ownGenerator ?? (
              <FreeGenerator m={generator} styleMessages={styleMessages} initialKind={kind} heading={fill(content.h1)} intro={fill(content.intro)} labels={copy.dashboardUi} />
            )}
          </div>
        </section>

        {!ownGenerator && !hosted && <PermanentOffer />}

        <section aria-labelledby="steps" className="bg-white">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-11 px-5 md:px-8 py-[52px] lg:grid-cols-2 lg:gap-20 lg:px-[60px] lg:py-[88px]">
            <div className="flex min-w-0 flex-col gap-6">
              <h2 id="steps" className="font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.02em] text-balance lg:text-[40px]">
                {landing.stepsHeading}
              </h2>
              <ol role="list" className="flex flex-col gap-[22px] text-[17px]">
                {content.steps.map((step, index) => (
                  <li key={step} data-testid={`landing-step-${index}`} className="flex items-start gap-4">
                    <span aria-hidden="true" className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-evergreen-soft font-display font-semibold text-evergreen-deep">{index + 1}</span>
                    <span className="min-w-0 pt-1 [overflow-wrap:anywhere]">{fill(step)}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex min-w-0 flex-col gap-8">
              {content.sections.map((section) => (
                <div key={section.heading} className="flex flex-col gap-3">
                  <h2 className="font-display text-2xl font-semibold leading-[1.08] tracking-[-0.02em] text-balance lg:text-[28px]">{fill(section.heading)}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-[17px] text-muted [overflow-wrap:anywhere]">
                      {fill(paragraph)}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="faq-title" className="bg-white">
          <div className="mx-auto max-w-[800px] px-5 md:px-8 pb-12 lg:max-w-[880px] lg:px-[60px] lg:pb-20">
            <h2 id="faq-title" className="mb-2.5 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.02em] text-balance lg:text-[40px]">
              {landing.faqHeading}
            </h2>
            {content.faq.map((item, index) => (
              <details key={item.q} className="public-details border-b border-line">
                <summary data-testid={`landing-faq-${index}`} className="flex min-h-[54px] cursor-pointer items-center justify-between gap-3 py-2.5 text-[17px] font-medium [overflow-wrap:anywhere]">
                  {fill(item.q)}<Icon name="chevron-down" className="details-chevron size-[18px] text-muted" />
                </summary>
                <p className="pb-4 text-[17px] text-muted [overflow-wrap:anywhere]">{fill(item.a)}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-quiet">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8 pt-10 pb-3 lg:px-[60px] lg:pt-16 lg:pb-10">
            <LandingDirectory current={slug} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
