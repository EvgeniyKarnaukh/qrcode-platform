import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatPrice, SKUS } from "@/modules/billing";
import { shortLinkQrText, shortLinkUrl } from "@/modules/codes";
import { getMessages } from "@/modules/i18n/server";
import codeStyle from "@/messages/code-style";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { ShieldIcon } from "@/app/_components/free-generator";
import { CreateForm } from "./create-form";

export const metadata: Metadata = {
  title: "Make a permanent QR code, €29 once | Lifetime QR Code",
  description:
    "A dynamic QR code you can edit after printing. One payment, no subscription, and it keeps working even if you stop paying us.",
  alternates: { canonical: "/create" },
};

const price = formatPrice(SKUS.permanent_single.amount, SKUS.permanent_single.currency);
/** Same length as a real printed link, so the design preview has the real density. */
const SAMPLE_QR_TEXT = shortLinkQrText(shortLinkUrl("https://ltqr.net", "abcdefg"), true);

export default async function CreatePage({ searchParams }: PageProps<"/[lang]/create">) {
  const styleMessages = await getMessages(codeStyle);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href="/" className={navLinkClass}>
          Free generator
        </Link>
        <Link href="/dashboard" className={navLinkClass}>
          My codes
        </Link>
      </SiteHeader>
      <main className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-6 py-14 lg:grid-cols-[1fr_420px]">
        <section className="flex flex-col gap-6">
          <h1 className="font-display text-[34px] leading-tight font-semibold sm:text-5xl">
            A permanent QR code, {price} once
          </h1>
          <Suspense>
            <CanceledNotice searchParams={searchParams} />
          </Suspense>
          <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
            <CreateForm price={price} styleMessages={styleMessages} sampleText={SAMPLE_QR_TEXT} />
          </div>
        </section>
        <aside className="flex flex-col gap-4 self-start rounded-card border-2 border-evergreen bg-surface p-7">
          <div className="flex items-start gap-3">
            <ShieldIcon />
            <strong className="text-lg font-semibold text-evergreen-deep">
              Your QR code will never stop working. Even if you stop paying us.
            </strong>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-ink-soft">
            <li>Change the link after printing, as often as you like</li>
            <li>No subscription, no renewal, no expiry date</li>
            <li>Download PNG and SVG for print right after payment</li>
            <li>Manage it from your dashboard with your email</li>
          </ul>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}

async function CanceledNotice({ searchParams }: { searchParams: PageProps<"/[lang]/create">["searchParams"] }) {
  const { canceled } = await searchParams;
  if (!canceled) return null;
  return (
    <p role="status" className="rounded-control bg-alert-soft px-4 py-3 text-ink">
      Payment was cancelled, nothing was charged. Your link is not saved yet, so enter it again when you are ready.
    </p>
  );
}
