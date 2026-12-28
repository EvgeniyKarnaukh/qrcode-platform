import Link from "next/link";
import generatorCatalog from "@/messages/generator";
import homeMessages from "@/messages/home";
import siteMessages from "@/messages/site";
import { singlePrice } from "@/app/_lib/price";
import { formatParts } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { accountPrimary } from "../chrome-classes";

/** The €29 offer under the first screen of the home page and the landing pages. Its ground continues the last wave of HeroWaves. */
export async function PermanentOffer() {
  const [generator, home, site, locale, to] = await Promise.all([
    getMessages(generatorCatalog), getMessages(homeMessages), getMessages(siteMessages), getLocale(), getHref(),
  ]);
  return (
    <section aria-labelledby="sale" className="relative -mt-0.5 bg-[#eef9f6]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 pt-7 pb-14 md:px-8 lg:items-center lg:px-[60px] lg:pt-11 lg:pb-[92px] lg:text-center">
        <h2 id="sale" className="font-display text-[32px] font-semibold leading-[1.08] tracking-[-.02em] text-balance lg:text-[44px]">{generator.upsell.title}</h2>
        <p className="text-[19px] text-muted">{home.sale}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-5">
          <p className="text-lg font-medium text-muted">{formatParts(site.home.priceOnce, { price: <span key="price" className="font-display text-[44px] font-semibold leading-none tracking-[-.03em] text-ink">{singlePrice(locale)}</span> })}</p>
          <Link href={to("/create")} data-testid="offer-make" className={`${accountPrimary} min-h-14 max-sm:w-full`}>{site.dashboardUi.make}</Link>
        </div>
      </div>
    </section>
  );
}
