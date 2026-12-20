import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { formatPrice, isPackSku, SKUS } from "@/modules/billing";
import { creditBalance } from "@/modules/billing/server";
import { shortLinkQrText, shortLinkUrl } from "@/modules/codes";
import { format, formatParts, formatPrice as formatLocalPrice } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import packsMessages from "@/messages/packs";
import codeStyle, { type CodeStyleMessages } from "@/messages/code-style";
import generatorMessages, { type GeneratorMessages } from "@/messages/generator";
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
  const [styleMessages, generator] = await Promise.all([getMessages(codeStyle), getMessages(generatorMessages)]);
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
            <Suspense
              fallback={<CreateForm price={price} styleMessages={styleMessages} sampleText={SAMPLE_QR_TEXT} generator={generator} />}
            >
              <FormWithCredits styleMessages={styleMessages} generator={generator} />
            </Suspense>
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
            <li>
              <PacksLink />
            </li>
          </ul>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}

async function CanceledNotice({ searchParams }: { searchParams: PageProps<"/[lang]/create">["searchParams"] }) {
  const { canceled, sku } = await searchParams;
  // Older pricing links point at /create?sku=pack_10; packs are bought on /packs.
  if (isPackSku(sku)) redirect(`${(await getHref())("/packs")}#${sku}`);
  if (!canceled) return null;
  return (
    <p role="status" className="rounded-control bg-alert-soft px-4 py-3 text-ink">
      Payment was cancelled, nothing was charged. Your link is not saved yet, so enter it again when you are ready.
    </p>
  );
}

/** Signed in with pack credits: the same form also offers "use 1 credit". */
async function FormWithCredits({ styleMessages, generator }: { styleMessages: CodeStyleMessages; generator: GeneratorMessages }) {
  const user = await getCurrentUser();
  const count = user ? await creditBalance(user.id) : 0;
  const form = { price, styleMessages, sampleText: SAMPLE_QR_TEXT, generator };
  if (count === 0) return <CreateForm {...form} />;
  const [t, locale] = await Promise.all([getMessages(packsMessages), getLocale()]);
  const credits = {
    count,
    locale,
    t: { useCredit: t.credits.useCredit, making: t.credits.making, errors: t.credits.errors, destination: t.bulk.form.destination },
  };
  return <CreateForm {...form} credits={credits} />;
}

async function PacksLink() {
  const [t, locale, to] = await Promise.all([getMessages(packsMessages), getLocale(), getHref()]);
  const prices = {
    price10: formatLocalPrice(locale, SKUS.pack_10.amount, "EUR"),
    price50: formatLocalPrice(locale, SKUS.pack_50.amount, "EUR"),
  };
  return (
    <>
      {formatParts(t.credits.createMore, {
        link: (
          <Link key="link" href={to("/packs")} className="font-medium text-evergreen-deep underline underline-offset-4">
            {format(t.credits.createMoreLink, prices)}
          </Link>
        ),
      })}
    </>
  );
}
