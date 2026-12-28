import type { ReactNode } from "react";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import generatorCatalog from "@/messages/generator";
import { FreeGenerator } from "@/app/_components/free-generator";
import { LandingDirectory } from "@/app/_components/landing/landing-page";
import { singlePrice } from "@/app/_lib/price";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { accountPrimary } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { AgencyArt, EventArt, HeroWaves, HomeArtDefs, PackagingArt, PeekingTortoise, RestaurantArt, WeatherArt } from "@/app/_components/home/art";
import { PlayOnView } from "@/app/_components/home/play-on-view";
import { PrintOnce } from "@/app/_components/home/print-once";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import siteMessages from "@/messages/site";
import { format, formatParts, formatPrice } from "@/modules/i18n";
import homeMessages from "@/messages/home";
import codexMessages from "@/messages/codex";
import codeStyle from "@/messages/code-style";
import faqCatalog from "@/messages/faq";
import chromeMessages from "@/messages/site-chrome";

export function generateMetadata() {
  return seoMetadata("/");
}

const section = "mx-auto flex max-w-[880px] flex-col gap-5 px-5 py-[52px] md:px-8 lg:px-[60px] lg:py-[88px]";
const heading = "font-display text-[32px] font-semibold leading-[1.08] tracking-[-.02em] lg:text-[40px]";
const chevronLink = "inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-evergreen no-underline";

export default async function Home() {
  const [codex, generatorMessages, styleMessages, to, locale, copy, faqCopy, chrome, art] = await Promise.all([
    getMessages(codexMessages), getMessages(generatorCatalog), getMessages(codeStyle),
    getHref(), getLocale(), getMessages(siteMessages), getMessages(faqCatalog), getMessages(chromeMessages), getMessages(homeMessages),
  ]);
  const h = copy.home;
  const price = singlePrice(locale);
  const uses: { Art: () => ReactNode; title: string; text: string; path: string }[] = [
    { Art: RestaurantArt, title: h.restaurants, text: h.restaurantText, path: "/qr-code-for-restaurant-menu" },
    { Art: PackagingArt, title: h.packaging, text: h.packagingText, path: "/qr-code-for-packaging" },
    { Art: EventArt, title: h.events, text: h.eventText, path: "/qr-code-for-events" },
    { Art: AgencyArt, title: h.agencies, text: h.agencyText, path: "/pricing#subs" },
  ];
  const comparison: [string, boolean, boolean][] = [
    [h.keepsWorking, true, true], [h.noSignup, true, false], [h.editLater, false, true], [h.seeScans, false, true],
  ];
  const faq = [{ q: h.freeQ, a: h.freeA }, { q: h.subQ, a: h.subA }, { q: h.moveQ, a: h.moveA }];
  return (
    <div className="min-h-screen bg-white">
      <SeoJsonLd path="/" />
      <HomeArtDefs />
      <PlayOnView />
      <SiteHeader currentPath="/" />
      <main>
        <section className="relative isolate overflow-hidden bg-aqua-soft">
          <HeroWaves />
          <div className="mx-auto max-w-[1200px] px-5 pt-8 pb-24 md:px-8 lg:px-[60px] lg:pt-14 lg:pb-[150px]">
            <FreeGenerator home m={generatorMessages} styleMessages={styleMessages} createHref={to("/create")} price={price} intro={h.signup} labels={copy.dashboardUi} />
          </div>
        </section>

        <section aria-labelledby="sale" className="relative -mt-0.5 bg-[#eef9f6]">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 pt-7 pb-14 md:px-8 lg:items-center lg:px-[60px] lg:pt-11 lg:pb-[92px] lg:text-center">
            <h2 id="sale" className={`${heading} text-balance lg:text-[44px]`}>{generatorMessages.upsell.title}</h2>
            <p className="text-[19px] text-muted">{art.sale}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-5">
              <p className="text-lg font-medium text-muted">{formatParts(h.priceOnce, { price: <span key="price" className="font-display text-[44px] font-semibold leading-none tracking-[-.03em] text-ink">{price}</span> })}</p>
              <Link href={to("/create")} data-testid="home-make" className={`${accountPrimary} min-h-14 max-sm:w-full`}>{copy.dashboardUi.make}</Link>
            </div>
          </div>
        </section>

        <PrintOnce t={art} />

        <section id="permanent" aria-labelledby="how" className={`${section} !pt-0`}>
          <h2 id="how" className={heading}>{h.compare}</h2>
          <table className="w-full border-collapse sm:table-fixed text-[15px] sm:text-base">
            <colgroup><col className="sm:w-[40%]" /><col className="sm:w-[30%]" /><col className="sm:w-[30%]" /></colgroup>
            <thead>
              <tr className="border-b border-line">
                <td />
                <th scope="col" className="pb-3 pl-1 text-center max-[359px]:text-[13px]">{h.freeShort}<span className="block font-normal text-muted">{formatPrice(locale, 0, "EUR")}</span></th>
                <th scope="col" className="pb-3 pl-1 text-center max-[359px]:text-[13px]">{h.permanentShort}<span className="block font-normal text-muted">{format(h.priceOnce, { price })}</span></th>
              </tr>
            </thead>
            <tbody>{comparison.map(([label, free, paid]) => (
              <tr key={label} className="min-h-[54px] border-b border-line">
                <th scope="row" className="py-3 pr-1 text-left font-medium max-[359px]:text-[14px]">{label}</th>
                {[free, paid].map((yes, index) => <td key={index} className="py-3 text-center">
                  <Icon name={yes ? "check" : "minus"} className={`mx-auto size-6 ${yes ? "text-evergreen" : "text-line-strong"}`} />
                  <span className="sr-only">{yes ? h.yes : h.no}</span>
                </td>)}
              </tr>
            ))}</tbody>
          </table>
          <Link href={to("/create")} className={`${accountPrimary} min-h-14 self-center max-sm:w-full`}>{copy.dashboardUi.make}</Link>
        </section>

        <section id="promise" data-play aria-labelledby="promise-title" className="promise-sky relative isolate overflow-hidden bg-[#a9e0ea]">
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[52px] bg-[#7dcfc3] lg:h-[74px]" />
          <div className="mx-auto grid max-w-[1200px] gap-7 px-5 pt-[52px] md:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-[50px] lg:px-[60px] lg:pt-20">
            <div className="flex flex-col items-start gap-4 self-center lg:pb-[110px]">
              <h2 id="promise-title" className={`${heading} text-balance lg:text-[48px]`}>{codex.promiseTitle}</h2>
              <p className="text-[17px]">{h.onlyStops}</p>
              <Link href={to("/codex")} className={`${chevronLink} text-evergreen-deep`}>{chrome.rules10}<Icon name="chevron-right" className="size-[18px]" /></Link>
            </div>
            <WeatherArt label={art.weather} />
          </div>
        </section>

        <section id="uses" aria-labelledby="who" className={`${section} max-w-[1200px]`}>
          <h2 id="who" className={heading}>{h.print}</h2>
          <div data-play className="grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4 lg:gap-6">
            {uses.map(({ Art, title, text, path }) => (
              <Link key={path} href={to(path)} className="art-use flex min-w-0 flex-col gap-1 text-ink no-underline">
                <Art />
                <h3 className="font-display text-lg font-semibold leading-tight [overflow-wrap:anywhere] lg:text-[21px]">{title}</h3>
                <p className="text-[15px] text-muted [overflow-wrap:anywhere]">{text}</p>
              </Link>
            ))}
          </div>
          <details className="public-details" data-testid="home-all-types">
            <summary data-testid="home-all-types-toggle" className={`${chevronLink} cursor-pointer`}>{h.allTypes}<Icon name="chevron-down" className="details-chevron size-[18px]" /></summary>
            <LandingDirectory compact />
          </details>
        </section>

        <section id="faq" aria-labelledby="faq-title" className={`${section} !pt-0`}>
          <h2 id="faq-title" className={heading}>{h.questions}</h2>
          <div>
            {faq.map(item => (
              <details key={item.q} className="public-details border-b border-line">
                <summary className="flex min-h-[58px] cursor-pointer items-center justify-between gap-3 py-2.5 text-[17px] font-medium">
                  {item.q}<Icon name="chevron-down" className="details-chevron size-[18px] text-muted" />
                </summary>
                <p className="pb-4 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
          <Link data-testid="home-all-questions" href={to("/faq")} prefetch={false} className={chevronLink}>{faqCopy.allQuestions}<Icon name="chevron-right" className="size-[18px]" /></Link>
        </section>
        <PeekingTortoise />
      </main>
      <SiteFooter />
    </div>
  );
}
