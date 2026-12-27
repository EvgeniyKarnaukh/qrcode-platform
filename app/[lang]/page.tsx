import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import generatorCatalog from "@/messages/generator";
import { FreeGenerator } from "@/app/_components/free-generator";
import { LandingDirectory } from "@/app/_components/landing/landing-page";
import { singlePrice } from "@/app/_lib/price";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { accountPrimary } from "@/app/_components/chrome-classes";
import { Icon, type IconName } from "@/app/_components/icon";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import siteMessages from "@/messages/site";
import { format, formatPrice } from "@/modules/i18n";
import codexMessages from "@/messages/codex";
import codeStyle from "@/messages/code-style";
import faqCatalog from "@/messages/faq";
import chromeMessages from "@/messages/site-chrome";

export function generateMetadata() {
  return seoMetadata("/");
}

const section = "mx-auto flex max-w-[880px] flex-col gap-5 px-5 py-[52px] md:px-8 lg:px-[60px] lg:py-[88px]";
const heading = "font-display text-[32px] font-semibold leading-[1.08] tracking-[-.02em] lg:text-[40px]";
const row = "flex min-h-[54px] items-center gap-3 border-b border-line py-2.5 text-[17px] font-medium";
const chevronLink = "inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-evergreen no-underline";

export default async function Home() {
  const [codex, generatorMessages, styleMessages, to, locale, copy, faqCopy, chrome] = await Promise.all([
    getMessages(codexMessages), getMessages(generatorCatalog), getMessages(codeStyle),
    getHref(), getLocale(), getMessages(siteMessages), getMessages(faqCatalog), getMessages(chromeMessages),
  ]);
  const h = copy.home;
  const price = singlePrice(locale);
  const uses: { icon: IconName; title: string; text: string; path: string }[] = [
    { icon: "restaurant", title: h.restaurants, text: h.restaurantText, path: "/qr-code-for-restaurant-menu" },
    { icon: "box", title: h.packaging, text: h.packagingText, path: "/qr-code-for-packaging" },
    { icon: "flag", title: h.events, text: h.eventText, path: "/qr-code-for-events" },
    { icon: "briefcase", title: h.agencies, text: h.agencyText, path: "/pricing#subs" },
  ];
  const comparison: [string, boolean, boolean][] = [
    [h.keepsWorking, true, true], [h.noSignup, true, false], [h.editLater, false, true], [h.seeScans, false, true],
  ];
  const faq = [{ q: h.freeQ, a: h.freeA }, { q: h.subQ, a: h.subA }, { q: h.moveQ, a: h.moveA }];
  return (
    <div className="min-h-screen bg-white">
      <SeoJsonLd path="/" />
      <SiteHeader currentPath="/" />
      <main>
        <section className="bg-aqua-soft">
          <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 lg:px-[60px] lg:py-14">
            <FreeGenerator m={generatorMessages} styleMessages={styleMessages} createHref={to("/create")} price={price} intro={h.signup} labels={copy.dashboardUi} />
          </div>
        </section>

        <section id="permanent" aria-labelledby="how" className={section}>
          <h2 id="how" className={heading}>{h.compare}</h2>
          <table className="w-full table-fixed border-collapse text-[15px] sm:text-base">
            <colgroup><col className="w-[31%] sm:w-[40%]" /><col className="w-[37%] sm:w-[30%]" /><col className="w-[32%] sm:w-[30%]" /></colgroup>
            <thead>
              <tr className="border-b border-line">
                <td />
                <th scope="col" className="pb-3 pl-1 text-center max-[359px]:text-[13px]">{h.freeShort}<span className="block font-normal text-muted">{formatPrice(locale, 0, "EUR")}</span></th>
                <th scope="col" className="pb-3 pl-1 text-center max-[359px]:text-[13px]">{h.permanentShort}<span className="block font-normal text-muted">{format(h.priceOnce, { price })}</span></th>
              </tr>
            </thead>
            <tbody>{comparison.map(([label, free, paid]) => (
              <tr key={label} className="min-h-[54px] border-b border-line">
                <th scope="row" className="py-3 text-left font-medium [overflow-wrap:anywhere]">{label}</th>
                {[free, paid].map((yes, index) => <td key={index} className="py-3 text-center">
                  <Icon name={yes ? "check" : "minus"} className={`mx-auto size-6 ${yes ? "text-evergreen" : "text-line-strong"}`} />
                  <span className="sr-only">{yes ? h.yes : h.no}</span>
                </td>)}
              </tr>
            ))}</tbody>
          </table>
          <Link href={to("/create")} className={`${accountPrimary} min-h-14 self-center max-sm:w-full`}>{copy.dashboardUi.make}</Link>
        </section>

        <section id="promise" aria-labelledby="promise-title" className="bg-evergreen-soft">
          <div className={section}>
            <Icon name="shield" className="size-10 text-evergreen" />
            <h2 id="promise-title" className={`${heading} text-balance text-evergreen-ink lg:text-[48px]`}>{codex.promiseTitle}</h2>
            <p className="text-[17px] text-evergreen-ink">{h.onlyStops}</p>
            <Link href={to("/codex")} className={chevronLink}>{chrome.rules10}<Icon name="chevron-right" className="size-[18px]" /></Link>
          </div>
        </section>

        <section id="uses" aria-labelledby="who" className={`${section} max-w-[1200px]`}>
          <h2 id="who" className={heading}>{h.print}</h2>
          <div className="grid gap-x-10 md:grid-cols-2">
            {uses.map(use => (
              <Link key={use.path} href={to(use.path)} className={`${row} text-ink no-underline`}>
                <Icon name={use.icon} className="size-[21px] text-evergreen" />
                <span className="min-w-0 flex-1">{use.title}<span className="block text-[15px] font-normal text-muted">{use.text}</span></span>
                <Icon name="chevron-right" className="size-[18px] text-muted" />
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
      </main>
      <SiteFooter />
    </div>
  );
}
