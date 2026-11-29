import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, SKUS } from "@/modules/billing";
import type { WaitlistPlan } from "@/modules/marketing";
import { navLinkClass, SiteFooter, SiteHeader } from "../_components/site-chrome";
import { ShieldIcon } from "../_components/free-generator";
import { PlanChooser } from "./plan-chooser";

export const metadata: Metadata = {
  title: "Pricing: permanent QR codes from €29 once, no subscription | Lifetime QR Code",
  description:
    "One permanent dynamic QR code for €29, packs of 10 and 50, and plans for teams. Pay once, edit the link any time, and it keeps working even if you stop paying us. Prices include VAT.",
  alternates: { canonical: "/pricing" },
};

const single = SKUS.permanent_single;

/** A pack goes on sale as soon as billing has a product with that many codes. */
function packLinks(): Partial<Record<WaitlistPlan, string>> {
  const links: Partial<Record<WaitlistPlan, string>> = {};
  for (const [sku, item] of Object.entries(SKUS)) {
    const codes = item.codes as number;
    if (codes === 10) links.pack_10 = `/create?sku=${sku}`;
    if (codes === 50) links.pack_50 = `/create?sku=${sku}`;
  }
  return links;
}

const FAQ = [
  {
    q: "Do codes from a pack expire if unused?",
    a: "No. Use them whenever you like. Each code you make keeps working for life.",
  },
  {
    q: "Can I get a VAT invoice?",
    a: "Yes. Add your company name and VAT number at checkout and the receipt shows them.",
  },
  {
    q: "What happens when I cancel a subscription?",
    a: "Every code keeps redirecting and you can still change links. Team tools and bulk features stop.",
  },
  {
    q: "When do Business and Agency open?",
    a: "Soon. Join the waitlist and we will email you once when your plan opens.",
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href="/pricing" aria-current="page" className={`${navLinkClass} font-semibold underline underline-offset-6`}>
          Pricing
        </Link>
        <Link href="/" className={navLinkClass}>
          Free generator
        </Link>
        <Link href="/dashboard" className={navLinkClass}>
          My codes
        </Link>
      </SiteHeader>

      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-6 pt-14 pb-24">
        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="font-display text-[40px] leading-[1.05] font-semibold tracking-tight sm:text-[56px]">
            Pay once. It works forever.
          </h1>
          <p className="max-w-[600px] text-lg text-muted">
            Every paid code keeps redirecting for life, even if you never pay us again. Prices include VAT.
          </p>
        </div>

        <PlanChooser singlePrice={formatPrice(single.amount, single.currency)} packLinks={packLinks()} />

        <section className="flex items-start gap-4 rounded-card bg-evergreen-soft p-7 sm:p-8">
          <span className="flex-none text-evergreen-deep">
            <ShieldIcon size={32} />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-2xl font-semibold text-evergreen-deep">
              Your QR code will never stop working. Even if you stop paying us.
            </h2>
            <p className="text-evergreen-ink">
              A paid code stops only if it is used for fraud, or the payment is refunded or disputed.{" "}
              <Link href="/#promise" className="text-evergreen-ink">
                Read the 10 rules we hold ourselves to
              </Link>
              .
            </p>
          </div>
        </section>

        <section aria-labelledby="pfaq" className="mx-auto flex w-full max-w-[800px] flex-col gap-2">
          <h2 id="pfaq" className="mb-2 font-display text-[26px] font-semibold sm:text-[28px]">
            Pricing questions
          </h2>
          {FAQ.map((item) => (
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
