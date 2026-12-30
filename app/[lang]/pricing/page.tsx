import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { SKUS } from "@/modules/billing";
import { formatPrice } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/pricing";
import chromeMessages from "@/messages/site-chrome";
import type { WaitlistPlan } from "@/modules/marketing";
import reviewMessages from "@/messages/reviews";
import { reviewsEnabled } from "@/modules/reviews/server";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { Icon } from "@/app/_components/icon";
import { CanceledNotice } from "@/app/_components/canceled-notice";
import { PlanChooser } from "./plan-chooser";
import { subscribeAction } from "./actions";
import { customDomainsEnabled } from "@/modules/domains/server";
import { pageFormsEnabled } from "@/modules/pages/server";
import { connectionsEnabled } from "@/modules/connections/server";
import { planFeatures } from "./plans";

/** Read when the page is built: turning the switch on needs a redeploy (ADR 0015). */
const live = { customDomain: customDomainsEnabled(), pageForm: pageFormsEnabled(), pageBooking: connectionsEnabled(), connections: connectionsEnabled() };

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

export default async function PricingPage() {
  const [t, chrome, to, locale, review] = await Promise.all([getMessages(messages), getMessages(chromeMessages), getHref(), getLocale(), getMessages(reviewMessages)]);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/pricing" />
      <SiteHeader currentPath="/pricing" />

      <main className="w-full">
        <div className="mx-auto max-w-[980px] px-5 pt-9 pb-7 text-center sm:pt-14">
          <h1 className="font-display text-[42px] leading-[1.08] font-semibold tracking-[-.02em] text-balance [overflow-wrap:anywhere] sm:text-[64px]">
            {t.hero.title}
          </h1>
          <p className="mt-3.5 text-[17px] text-muted">
            {t.hero.vat}
          </p>
        </div>

        <div className="mx-auto w-full max-w-[600px] px-5 [&:has(p)]:pb-4"><CanceledNotice label={t.checkout.canceled} /></div>
        <PlanChooser
          locale={locale}
          singlePrice={formatPrice(locale, single.amount, single.currency.toUpperCase())}
          packLinks={packLinks(to)}
          hrefs={{ create: to("/create"), privacy: to("/privacy"), terms: to("/terms"), refund: to("/refund-policy"), partner: to("/support#write") }}
          t={{ packs: t.packs, subs: t.subs, waitlist: t.waitlist, checkout: t.checkout }}
          vat={t.hero.vat}
          close={chrome.close}
          reviewLabel={reviewsEnabled() ? review.decline : null}
          features={{ business: planFeatures("business", locale, t.subs, live), agency: planFeatures("agency", locale, t.subs, live) }}
          checkoutAction={subscribeAction.bind(null, { successPath: to("/pricing/done"), cancelPath: to("/pricing?canceled=1") })}
        />

        <section aria-labelledby="pfaq" className="mx-auto w-full max-w-[800px] px-5 pt-[52px] pb-[64px]">
          <h2 id="pfaq" className="mb-5 font-display text-[30px] font-semibold leading-[1.08] tracking-[-.02em]">
            {t.faq.title}
          </h2>
          {t.faq.items.map((item, index) => (
            <details key={item.q} className="public-details border-b border-line" data-testid={`pricing-faq-${index}`}>
              <summary data-testid={`pricing-faq-toggle-${index}`} className="flex min-h-[54px] cursor-pointer items-center justify-between gap-3 py-2.5 text-[17px] font-medium">{item.q}<Icon name="chevron-down" className="details-chevron size-[18px] text-muted" /></summary>
              <p className="pb-4 text-muted">{item.a}</p>
            </details>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
