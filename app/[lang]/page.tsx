import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import generatorCatalog from "@/messages/generator";
import { FreeGenerator, ShieldIcon } from "@/app/_components/free-generator";
import { LandingDirectory } from "@/app/_components/landing/landing-page";
import { singlePrice } from "@/app/_lib/price";
import { navLinkClass, SiteFooter, SiteHeader, textLinkClass } from "@/app/_components/site-chrome";
import { UseIcon } from "@/app/_components/use-icons";
import { CODEX_RULES, RULE_STATUS_CLASS } from "@/app/_lib/codex";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import siteMessages from "@/messages/site";
import { format } from "@/modules/i18n";
import codexMessages from "@/messages/codex";
import codeStyle from "@/messages/code-style";
import faqCatalog from "@/messages/faq";

export function generateMetadata() {
  return seoMetadata("/");
}

export default async function Home() {
  const [codex, generatorMessages, styleMessages, to, locale, copy, faqCopy] = await Promise.all([
    getMessages(codexMessages),
    getMessages(generatorCatalog),
    getMessages(codeStyle),
    getHref(),
    getLocale(),
    getMessages(siteMessages),
    getMessages(faqCatalog),
  ]);
  const h = copy.home;
  const price = singlePrice(locale);
  const uses = [
    { icon: "menu" as const, title: h.restaurants, text: h.restaurantText },
    { icon: "box" as const, title: h.packaging, text: h.packagingText },
    { icon: "team" as const, title: h.agencies, text: h.agencyText },
    { icon: "sign" as const, title: h.events, text: h.eventText },
  ];
  const faq = [{ q: h.freeQ, a: h.freeA }, { q: h.subQ, a: h.subA }, { q: h.moveQ, a: h.moveA }];
  return (
    <div className="min-h-screen bg-ground">
      <SeoJsonLd path="/" />
      <SiteHeader>
        <Link href={to("/pricing")} className={navLinkClass}>{h.pricing}</Link>
        <a href="#promise" className={navLinkClass}>{h.promise}</a>
        <a href="#uses" className={navLinkClass}>{h.business}</a>
        <a href="#faq" className={navLinkClass}>{h.questions}</a>
        <Link href={to("/dashboard")} prefetch={false} className={navLinkClass}>{h.codes}</Link>
      </SiteHeader>

      <main>
        <section className="bg-aqua-soft">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-9 sm:pt-14 pb-12 sm:pb-18">
            <FreeGenerator m={generatorMessages} styleMessages={styleMessages} createHref={to("/create")} price={price} />
          </div>
        </section>

        <section id="permanent" aria-labelledby="how" className="scroll-mt-4 border-t border-line bg-surface">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 sm:px-6 py-12 sm:py-18">
            <h2 id="how" className="font-display text-[30px] font-semibold sm:text-4xl">{h.choice}</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-card border border-line p-5 sm:p-7">
                <h3 className="text-xl font-semibold">{h.static}</h3>
                <p className="text-muted">{h.staticText}</p>
                <ul className="flex list-disc flex-col gap-1.5 pl-5">
                  <li>{h.downloads}</li>
                  <li>{h.signup}</li>
                  <li>{h.noEdit}</li>
                </ul>
              </div>
              <div className="flex flex-col gap-3 rounded-card border-2 border-evergreen p-5 sm:p-7">
                <h3 className="text-xl font-semibold">{format(h.permanent, { price: price })}</h3>
                <p className="text-muted">{h.dynamicText}</p>
                <ul className="flex list-disc flex-col gap-1.5 pl-5">
                  <li>{h.edit}</li>
                  <li>{h.scans}</li>
                  <li>{h.forever}</li>
                </ul>
                <Link
                  href={to("/create")}
                  className="mt-auto inline-flex min-h-12 w-fit items-center justify-center rounded-control bg-evergreen px-5 py-2 text-center font-semibold text-white no-underline hover:bg-evergreen-deep"
                >
                  {format(h.make, { price: price })}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="promise" aria-labelledby="promise-title" className="scroll-mt-4 border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 sm:px-6 py-12 sm:py-18">
            <div className="flex flex-col gap-4 rounded-card bg-evergreen-soft p-5 sm:flex-row sm:items-start sm:p-10">
              <span className="flex-none text-evergreen-deep">
                <ShieldIcon size={40} />
              </span>
              <div className="flex flex-col gap-3">
                <h2 id="promise-title" className="font-display text-[30px] leading-tight font-semibold text-evergreen-deep sm:text-4xl">
                  {codex.promiseTitle}
                </h2>
                <p className="max-w-[720px] text-lg text-evergreen-ink">{codex.promiseText}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-display text-2xl font-semibold">{codex.rulesTitle}</h3>
              <p className="max-w-[720px] text-muted">{codex.rulesLead}</p>
            </div>
            <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {CODEX_RULES.map((rule, index) => (
                <li key={rule.id} className="flex gap-4 rounded-card border border-line bg-surface p-5 sm:p-6">
                  <span aria-hidden="true" className="font-display text-2xl font-semibold text-muted">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <strong className="font-semibold">{codex.rules[rule.id].title}</strong>
                    <span className="text-muted">{codex.rules[rule.id].text}</span>
                    <span
                      className={`mt-1 self-start rounded-full px-2.5 py-0.5 text-sm font-medium ${RULE_STATUS_CLASS[rule.status]}`}
                    >
                      {codex.status[rule.status]}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <Link href={to("/codex")} className={`w-fit ${textLinkClass}`}>
                {codex.readAll}
              </Link>
              <Link href={to("/pricing")} className={`w-fit ${textLinkClass}`}>
                {codex.seePrices}
              </Link>
            </div>
          </div>
        </section>

        <section id="uses" aria-labelledby="who" className="scroll-mt-4 border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 sm:px-6 py-12 sm:py-18">
            <h2 id="who" className="font-display text-[30px] font-semibold sm:text-4xl">{h.print}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {uses.map((use) => (
                <div key={use.title} className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5 sm:p-6">
                  <UseIcon name={use.icon} />
                  <strong className="font-semibold">{use.title}</strong>
                  <span className="text-muted">{use.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="QR code types" className="border-t border-line">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 sm:py-18">
            <LandingDirectory />
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-4 border-t border-line bg-surface">
          <div className="mx-auto flex max-w-[800px] flex-col gap-4 px-4 sm:px-6 py-12 sm:py-18">
            <h2 id="faq-title" className="mb-2 font-display text-[30px] font-semibold sm:text-4xl">{h.questions}</h2>
            {faq.map((item) => (
              <details key={item.q} className="border-b border-line py-4">
                <summary className="cursor-pointer text-[17px] font-semibold">{item.q}</summary>
                <p className="mt-3 text-muted">{item.a}</p>
              </details>
            ))}
            <Link data-testid="home-all-questions" href={to("/faq")} prefetch={false} className={`mt-2 w-fit ${textLinkClass}`}>{faqCopy.allQuestions}</Link>
          </div>
        </section>
      </main>

      <SiteFooter tagline={h.footerTag} />
    </div>
  );
}
