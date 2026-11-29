import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { formatPrice, PACK_SKUS, packSavingPercent, pricePerCode, SKUS, type PackSku } from "@/modules/billing";
import { creditBalance } from "@/modules/billing/server";
import { ShieldIcon } from "../_components/free-generator";
import { navLinkClass, SiteFooter, SiteHeader } from "../_components/site-chrome";
import { PackButton } from "./pack-button";

export const metadata: Metadata = {
  title: "QR code packs: 10 for €199, 50 for €690 | Lifetime QR Code",
  description:
    "Buy permanent dynamic QR codes in packs and make them one by one, from a list or from a CSV file. One payment, no subscription, codes never stop working.",
  alternates: { canonical: "/packs" },
};

const single = formatPrice(SKUS.permanent_single.amount, SKUS.permanent_single.currency);

const PACK_TEXT: Record<PackSku, { title: string; fit: string }> = {
  pack_10: { title: "10 permanent codes", fit: "Tables, rooms, a small shop or a few listings" },
  pack_50: { title: "50 permanent codes", fit: "Venues, estate agents, products, events" },
};

export default function PacksPage({ searchParams }: PageProps<"/packs">) {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href="/create" className={navLinkClass}>
          One code
        </Link>
        <Link href="/dashboard" className={navLinkClass}>
          My codes
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-10 px-6 py-14">
        <div className="flex max-w-[720px] flex-col gap-4">
          <h1 className="font-display text-[34px] leading-tight font-semibold sm:text-5xl">
            More codes, lower price per code
          </h1>
          <p className="text-lg text-ink-soft">
            A pack adds credits to your account. Each credit makes one permanent QR code, whenever you need it: one by
            one, from a pasted list or from a CSV file. Credits do not expire.
          </p>
          <Suspense>
            <Notices searchParams={searchParams} />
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
                <h2 className="text-xl font-semibold">{PACK_TEXT[sku].title}</h2>
                <span className="rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">
                  Save {packSavingPercent(sku)}%
                </span>
              </div>
              <p>
                <span className="font-display text-5xl font-semibold">{formatPrice(SKUS[sku].amount, SKUS[sku].currency)}</span>
                <span className="ml-2 text-muted">once, VAT included</span>
              </p>
              <p className="text-ink-soft">
                {formatPrice(pricePerCode(sku), SKUS[sku].currency)} per code instead of {single}. {PACK_TEXT[sku].fit}.
              </p>
              <PackButton sku={sku} label={`Buy ${SKUS[sku].codes} codes`} />
            </section>
          ))}
        </div>

        <aside className="flex flex-col gap-4 rounded-card border border-line bg-surface p-7">
          <div className="flex items-start gap-3">
            <ShieldIcon />
            <strong className="text-lg font-semibold text-evergreen-deep">
              Every code from a pack never stops working. Even if you stop paying us.
            </strong>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-ink-soft">
            <li>Change any code&apos;s link after printing, as often as you like</li>
            <li>Make many codes at once and download them as one ZIP of print-ready SVG files</li>
            <li>No subscription, no renewal, no expiry date, for the codes or the credits</li>
          </ul>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Notices({ searchParams }: { searchParams: PageProps<"/packs">["searchParams"] }) {
  const [{ canceled }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const balance = user ? await creditBalance(user.id) : 0;
  return (
    <>
      {canceled ? (
        <p role="status" className="rounded-control bg-alert-soft px-4 py-3 text-ink">
          Payment was cancelled, nothing was charged.
        </p>
      ) : null}
      {user && balance > 0 ? (
        <p className="rounded-control bg-evergreen-soft px-4 py-3 text-evergreen-ink">
          You have <strong>{balance}</strong> {balance === 1 ? "credit" : "credits"} left.{" "}
          <Link href="/dashboard/bulk" className="font-semibold text-evergreen-deep underline underline-offset-4">
            Make codes now
          </Link>
        </p>
      ) : null}
    </>
  );
}
