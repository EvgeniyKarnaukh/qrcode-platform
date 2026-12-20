import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { PACK_SKUS, packSavingPercent, pricePerCode, SKUS } from "@/modules/billing";
import { creditBalance } from "@/modules/billing/server";
import { format, formatPrice, languageAlternates, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PacksMessages } from "@/messages/packs";
import { ShieldIcon } from "@/app/_components/free-generator";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { site } from "@/app/_lib/site";
import { PackButton } from "./pack-button";

const price = (locale: Locale, sku: keyof typeof SKUS) => formatPrice(locale, SKUS[sku].amount, SKUS[sku].currency.toUpperCase());

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return {
    title: format(t.meta.title, { brand: site.brandName, price10: price(locale, "pack_10"), price50: price(locale, "pack_50") }),
    description: t.meta.description,
    alternates: { canonical: to("/packs"), languages: languageAlternates("/packs") },
  };
}

export default async function PacksPage({ searchParams }: PageProps<"/[lang]/packs">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  const single = price(locale, "permanent_single");
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/create")} className={navLinkClass}>
          {t.nav.oneCode}
        </Link>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {t.nav.myCodes}
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-10 px-6 py-14">
        <div className="flex max-w-[720px] flex-col gap-4">
          <h1 className="font-display text-[34px] leading-tight font-semibold sm:text-5xl">{t.packs.title}</h1>
          <p className="text-lg text-ink-soft">{t.packs.lead}</p>
          <Suspense>
            <Notices searchParams={searchParams} t={t} locale={locale} bulkHref={to("/dashboard/bulk")} />
          </Suspense>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {PACK_SKUS.map((sku) => (
            <section
              key={sku}
              id={sku}
              className={`flex flex-col gap-5 rounded-card bg-surface p-7 ${sku === "pack_50" ? "border-2 border-evergreen" : "border border-line"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-xl font-semibold">{t.packs[sku].title}</h2>
                <span className="rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">
                  {format(t.packs.save, { percent: packSavingPercent(sku) })}
                </span>
              </div>
              <p>
                <span className="font-display text-5xl font-semibold">{price(locale, sku)}</span>
                <span className="ml-2 text-muted">{t.packs.once}</span>
              </p>
              <p className="text-ink-soft">
                {format(t.packs.perCode, {
                  perCode: formatPrice(locale, pricePerCode(sku), SKUS[sku].currency.toUpperCase()),
                  single,
                })}{" "}
                {t.packs[sku].fit}
              </p>
              <PackButton
                sku={sku}
                label={format(t.packs.buy, { count: SKUS[sku].codes })}
                t={{
                  opening: t.packs.opening,
                  errors: t.packs.errors,
                  consent: t.packs.consent,
                  terms: t.packs.terms,
                  refund: t.packs.refund,
                }}
                links={{ terms: to("/terms"), refund: to("/refund-policy") }}
              />
            </section>
          ))}
        </div>

        <aside className="flex flex-col gap-4 rounded-card border border-line bg-surface p-7">
          <div className="flex items-start gap-3">
            <ShieldIcon />
            <strong className="text-lg font-semibold text-evergreen-deep">{t.packs.promise}</strong>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-ink-soft">
            {t.packs.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Notices({
  searchParams,
  t,
  locale,
  bulkHref,
}: {
  searchParams: PageProps<"/[lang]/packs">["searchParams"];
  t: PacksMessages;
  locale: Locale;
  bulkHref: string;
}) {
  const [{ canceled }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const balance = user ? await creditBalance(user.id) : 0;
  return (
    <>
      {canceled ? (
        <p role="status" className="rounded-control bg-alert-soft px-4 py-3 text-ink">
          {t.packs.canceled}
        </p>
      ) : null}
      {user && balance > 0 ? (
        <p className="rounded-control bg-evergreen-soft px-4 py-3 text-evergreen-ink">
          {plural(locale, balance, t.packs.balance)}{" "}
          <Link href={bulkHref} className="font-semibold text-evergreen-deep underline underline-offset-4">
            {t.packs.makeNow}
          </Link>
        </p>
      ) : null}
    </>
  );
}
