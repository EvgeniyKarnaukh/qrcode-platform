import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, SKUS } from "@/modules/billing";
import type { WaitlistPlan } from "@/modules/marketing";
import { navLinkClass, SiteFooter, SiteHeader } from "../_components/site-chrome";
import { ShieldIcon } from "../_components/free-generator";
import { PlanChooser } from "./plan-chooser";
import t from "@/messages/pricing/en";

export const metadata: Metadata = {
  title: t.meta.title,
  description: t.meta.description,
  alternates: { canonical: "/pricing" },
};

const single = SKUS.permanent_single;

/** A pack goes on sale as soon as billing has a product with that many codes. */
function packLinks(): Partial<Record<WaitlistPlan, string>> {
  const links: Partial<Record<WaitlistPlan, string>> = {};
  for (const [sku, item] of Object.entries(SKUS)) {
    const codes = item.codes as number;
    if (codes === 10) links.pack_10 = `/packs#${sku}`;
    if (codes === 50) links.pack_50 = `/packs#${sku}`;
  }
  return links;
}

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href="/pricing" aria-current="page" className={`${navLinkClass} font-semibold underline underline-offset-6`}>
          {t.nav.pricing}
        </Link>
        <Link href="/" className={navLinkClass}>
          {t.nav.freeGenerator}
        </Link>
        <Link href="/dashboard" className={navLinkClass}>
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

        <PlanChooser
          singlePrice={formatPrice(single.amount, single.currency)}
          packLinks={packLinks()}
          t={{ packs: t.packs, subs: t.subs, waitlist: t.waitlist }}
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
              <Link href="/codex" className="text-evergreen-ink">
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
