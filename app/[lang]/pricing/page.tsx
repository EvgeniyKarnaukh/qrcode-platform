import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { SKUS } from "@/modules/billing";
import { formatPrice } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/pricing";
import type { WaitlistPlan } from "@/modules/marketing";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { ShieldIcon } from "@/app/_components/free-generator";
import { PlanChooser } from "./plan-chooser";
import { subscribeAction } from "./actions";
import { customDomainsEnabled } from "@/modules/domains/server";
import { planFeatures } from "./plans";

/** Read when the page is built: turning the switch on needs a redeploy (ADR 0015). */
const live = { customDomain: customDomainsEnabled() };

export function generateMetadata() {
  return seoMetadata("/pricing");
}

const single = SKUS.permanent_single;

/** A pack goes on sale as soon as billing has a product with that many codes. */
function packLinks(to: (path: string) => string): Partial<Record<WaitlistPlan, string>> {
  const links: Partial<Record<WaitlistPlan, string>> = {};
  for (const [sku, item] of Object.entries(SKUS)) {
    const codes = item.codes as number;
    if (codes === 10) links.pack_10 = to(`/packs#${sku}`);
    if (codes === 50) links.pack_50 = to(`/packs#${sku}`);
  }
  return links;
}

export default async function PricingPage({ searchParams }: PageProps<"/[lang]/pricing">) {
  const [t, to, locale] = await Promise.all([getMessages(messages), getHref(), getLocale()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SeoJsonLd path="/pricing" />
      <SiteHeader>
        <Link href={to("/pricing")} aria-current="page" className={`${navLinkClass} font-semibold underline underline-offset-6`}>
          {t.nav.pricing}
        </Link>
        <Link href={to("/")} className={navLinkClass}>
          {t.nav.freeGenerator}
        </Link>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {t.nav.myCodes}
        </Link>
      </SiteHeader>

      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-6 pt-14 pb-24">
        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="font-display text-[40px] leading-[1.05] font-semibold tracking-tight sm:text-[56px]">
            {t.hero.title}
          </h1>
          <p className="max-w-[600px] text-lg text-muted">
            {t.hero.lead}
          </p>
        </div>

        <Suspense>
          <CanceledNotice searchParams={searchParams} label={t.checkout.canceled} />
        </Suspense>
        <PlanChooser
          locale={locale}
          singlePrice={formatPrice(locale, single.amount, single.currency.toUpperCase())}
          packLinks={packLinks(to)}
          hrefs={{ create: to("/create"), privacy: to("/privacy"), terms: to("/terms"), refund: to("/refund-policy"), partner: to("/support#write") }}
          t={{ packs: t.packs, subs: t.subs, waitlist: t.waitlist, checkout: t.checkout }}
          features={{ business: planFeatures("business", locale, t.subs, live), agency: planFeatures("agency", locale, t.subs, live) }}
          checkoutAction={subscribeAction.bind(null, { successPath: to("/pricing/done"), cancelPath: to("/pricing?canceled=1") })}
        />

        <section className="flex items-start gap-4 rounded-card bg-evergreen-soft p-7 sm:p-8">
          <span className="flex-none text-evergreen-deep">
            <ShieldIcon size={32} />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-2xl font-semibold text-evergreen-deep">
              {t.promise.title}
            </h2>
            <p className="text-evergreen-ink">
              {t.promise.text}{" "}
              <Link href={to("/codex")} className="text-evergreen-ink">
                {t.promise.rulesLink}
              </Link>
              .
            </p>
          </div>
        </section>

        <section aria-labelledby="pfaq" className="mx-auto flex w-full max-w-[800px] flex-col gap-2">
          <h2 id="pfaq" className="mb-2 font-display text-[26px] font-semibold sm:text-[28px]">
            {t.faq.title}
          </h2>
          {t.faq.items.map((item) => (
            <details key={item.q} className="border-b border-line py-4">
              <summary className="cursor-pointer text-[17px] font-semibold">{item.q}</summary>
              <p className="mt-3 text-muted">{item.a}</p>
            </details>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

async function CanceledNotice({ searchParams, label }: { searchParams: PageProps<"/[lang]/pricing">["searchParams"]; label: string }) {
  const { canceled } = await searchParams;
  return canceled === "1" ? <p role="status" className="rounded-control bg-alert-soft p-4 text-ink">{label}</p> : null;
}
