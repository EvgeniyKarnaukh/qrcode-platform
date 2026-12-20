import type { Metadata } from "next";
import Link from "next/link";
import landingCatalog, { type LandingContent, type LandingMessages, type LandingSlug } from "@/messages/landing";
import generatorCatalog from "@/messages/generator";
import codeStyle from "@/messages/code-style";
import { getMessages } from "@/modules/i18n/server";
import { languageAlternates } from "@/modules/i18n";
import { site } from "../../_lib/site";
import { FreeGenerator, ShieldIcon } from "../free-generator";
import { isKind } from "../generator/kinds";
import { navLinkClass, SiteFooter, SiteHeader } from "../site-chrome";
import { landingPath, LANDING_SLUGS } from "./slugs";

const fill = (text: string) => text.replaceAll("{price}", site.permanentPrice);

function page(landing: LandingMessages, slug: LandingSlug): LandingContent {
  return landing.pages[slug];
}

/** Language versions of a landing page (hreflang), from the languages the site speaks. */
function languages(slug: LandingSlug): Record<string, string> {
  return languageAlternates(landingPath(slug));
}

export async function landingMetadata(slug: LandingSlug): Promise<Metadata> {
  const content = page(await getMessages(landingCatalog), slug);
  const title = `${fill(content.title)} | ${site.brandName}`;
  const description = fill(content.description);
  return {
    title,
    description,
    alternates: { canonical: landingPath(slug), languages: languages(slug) },
    openGraph: { title, description, url: landingPath(slug), siteName: site.brandName, type: "website" },
    twitter: { card: "summary", title, description },
  };
}

/** JSON in a script tag: escape < so text can never close the tag. */
function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function structuredData(landing: LandingMessages, slug: LandingSlug, content: LandingContent) {
  const url = `${site.url}${landingPath(slug)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: landing.breadcrumbHome, item: `${site.url}/` },
        { "@type": "ListItem", position: 2, name: content.nav, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: fill(content.h1),
      url,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      provider: { "@type": "Organization", name: site.brandName, url: site.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: content.faq.map((item) => ({
        "@type": "Question",
        name: fill(item.q),
        acceptedAnswer: { "@type": "Answer", text: fill(item.a) },
      })),
    },
  ];
}

/** Links to every landing page, grouped. Used on landing pages and the home page. */
export async function LandingDirectory({ current }: { current?: LandingSlug }) {
  const landing = await getMessages(landingCatalog);
  const groups: { heading: string; slugs: LandingSlug[] }[] = [
    { heading: landing.typesHeading, slugs: LANDING_SLUGS.filter((slug) => page(landing, slug).group === "type") },
    { heading: landing.usesHeading, slugs: LANDING_SLUGS.filter((slug) => page(landing, slug).group === "use") },
  ];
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
                  href={landingPath(slug)}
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

export async function LandingPage({ slug }: { slug: LandingSlug }) {
  const [landing, generator, styleMessages] = await Promise.all([
    getMessages(landingCatalog),
    getMessages(generatorCatalog),
    getMessages(codeStyle),
  ]);
  const content = page(landing, slug);
  const kind = isKind(content.kind) ? content.kind : "website";

  return (
    <div className="flex min-h-screen flex-col bg-ground">
      {structuredData(landing, slug, content).map((data) => (
        <JsonLd key={data["@type"]} data={data} />
      ))}
      <SiteHeader>
        <Link href="/" className={navLinkClass}>
          {landing.breadcrumbHome}
        </Link>
        <Link href="/dashboard" className={navLinkClass}>
          {landing.myCodes}
        </Link>
      </SiteHeader>

      <main>
        <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-18">
          <FreeGenerator m={generator} styleMessages={styleMessages} initialKind={kind} heading={fill(content.h1)} intro={fill(content.intro)} />
        </section>

        <section aria-labelledby="steps" className="border-t border-line bg-surface">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-12 px-6 py-18 lg:grid-cols-[1fr_1fr]">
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

        <section className="border-t border-line">
          <div className="mx-auto max-w-[1200px] px-6 py-14">
            <div className="flex flex-col gap-4 rounded-card border-2 border-evergreen bg-surface p-7 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldIcon />
                <div className="flex flex-col gap-1">
                  <strong className="text-lg font-semibold">{landing.permanent.title}</strong>
                  <span className="max-w-[640px] text-muted">{landing.permanent.text}</span>
                </div>
              </div>
              <Link
                href="/create"
                className="inline-flex min-h-12 flex-none items-center justify-center rounded-control bg-evergreen px-5 font-semibold text-white no-underline hover:bg-evergreen-deep"
              >
                {fill(landing.permanent.cta)}
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="faq-title" className="border-t border-line bg-surface">
          <div className="mx-auto flex max-w-[800px] flex-col gap-4 px-6 py-18">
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
          <div className="mx-auto max-w-[1200px] px-6 py-18">
            <LandingDirectory current={slug} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
