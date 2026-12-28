import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { PACK_SKUS, packSavingPercent, pricePerCode, SKUS } from "@/modules/billing";
import { creditBalance } from "@/modules/billing/server";
import { format, formatPrice, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PacksMessages } from "@/messages/packs";
import siteMessages from "@/messages/site";
import pricingMessages from "@/messages/pricing";
import reviewMessages from "@/messages/reviews";
import { reviewsEnabled } from "@/modules/reviews/server";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { Icon } from "@/app/_components/icon";
import { PackButton } from "./pack-button";

const price = (locale: Locale, sku: keyof typeof SKUS) => formatPrice(locale, SKUS[sku].amount, SKUS[sku].currency.toUpperCase());

export function generateMetadata() {
  return seoMetadata("/packs");
}

export default async function PacksPage({ searchParams }: PageProps<"/[lang]/packs">) {
  const [t, locale, to, copy, pricing, review] = await Promise.all([getMessages(messages), getLocale(), getHref(), getMessages(siteMessages), getMessages(pricingMessages), getMessages(reviewMessages)]);
  const choices = PACK_SKUS.map(sku => ({
    sku, title: plural(locale, SKUS[sku].codes, pricing.packs.codeCount),
    price: price(locale, sku),
    note: format(t.packs.codeNote, {
      perCode: formatPrice(locale, pricePerCode(sku), SKUS[sku].currency.toUpperCase()),
      percent: packSavingPercent(sku),
    }),
    label: format(t.packs.payFor, { price: price(locale, sku), count: SKUS[sku].codes }),
  }));
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/packs" />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[600px] flex-1 flex-col gap-6 px-5 pt-8 pb-[52px] sm:pt-[72px] sm:pb-[88px]">
        <header className="flex flex-col gap-3.5">
          <h1 className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-.02em] text-balance sm:text-[44px] [overflow-wrap:anywhere]">{t.packs.title}</h1>
          <p className="text-[17px] text-muted">{t.packs.lead}</p>
          <Suspense>
            <Notices searchParams={searchParams} t={t} locale={locale} bulkHref={to("/dashboard/bulk")} />
          </Suspense>
        </header>
        <PackButton choices={choices} locale={locale}
          t={{ opening: t.packs.opening, errors: t.packs.errors, consent: t.packs.consent, accept: t.packs.accept, terms: t.packs.terms, refund: t.packs.refund, buy: t.packs.buy }}
          groupLabel={pricing.packs.chooseCount} oneTime={copy.formUi.oneTime} reviewLabel={reviewsEnabled() ? review.decline : null}
          links={{ terms: to("/terms"), refund: to("/refund-policy") }} />
        <ul className="flex flex-col gap-3">
          {t.packs.points.map(point => (
            <li key={point} className="flex items-start gap-2.5 text-[17px]">
              <Icon name="check" className="mt-0.5 size-[21px] text-evergreen" />
              <span className="min-w-0">{point}</span>
            </li>
          ))}
        </ul>
        <p className="text-[15px] text-muted">{copy.home.onlyStops}</p>
        <Link data-testid="packs-one" href={to("/create")} className="inline-flex min-h-11 w-fit items-center gap-1.5 font-semibold text-evergreen-deep hover:underline">
          {format(t.packs.needOne, { price: price(locale, "permanent_single") })}<Icon name="chevron-right" className="size-[18px]" />
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Notices({ searchParams, t, locale, bulkHref }: {
  searchParams: PageProps<"/[lang]/packs">["searchParams"]; t: PacksMessages; locale: Locale; bulkHref: string;
}) {
  const [{ canceled }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const balance = user ? await creditBalance(user.id) : 0;
  return (
    <>
      {canceled && <p role="status" className="rounded-[14px] bg-alert-soft px-4 py-3 text-ink">{t.packs.canceled}</p>}
      {user && balance > 0 ? (
        <Link href={bulkHref} className="flex min-h-[68px] items-center gap-3 rounded-2xl bg-evergreen-soft px-4 py-3 text-ink hover:text-evergreen">
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{plural(locale, balance, t.packs.balance)}</span>
            <span className="block text-[15px] text-muted">{t.packs.makeNow}</span>
          </span>
          <Icon name="chevron-right" className="size-[18px] text-muted" />
        </Link>
      ) : null}
    </>
  );
}
