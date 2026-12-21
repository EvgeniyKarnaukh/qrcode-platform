import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { isPackSku, SKUS } from "@/modules/billing";
import { creditBalance } from "@/modules/billing/server";
import { shortLinkQrText, shortLinkUrl } from "@/modules/codes";
import { format, formatParts, localizedAlternates, formatPrice as formatLocalPrice } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import siteMessages from "@/messages/site";
import packsMessages from "@/messages/packs";
import codeStyle, { type CodeStyleMessages } from "@/messages/code-style";
import generatorMessages, { type GeneratorMessages } from "@/messages/generator";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { ShieldIcon } from "@/app/_components/free-generator";
import { CreateForm } from "./create-form";

export async function generateMetadata(): Promise<Metadata> {
  const [copy, locale] = await Promise.all([getMessages(siteMessages), getLocale()]);
  return {
    title: format(copy.create.createTitle, { price: codePrice(locale) }),
    description: copy.create.createPromise,
    alternates: localizedAlternates(locale, "/create"),
  };
}

const codePrice = (locale: Awaited<ReturnType<typeof getLocale>>) => formatLocalPrice(locale, SKUS.permanent_single.amount, "EUR");
/** Same length as a real printed link, so the design preview has the real density. */
const SAMPLE_QR_TEXT = shortLinkQrText(shortLinkUrl("https://ltqr.net", "abcdefg"), true);

export default async function CreatePage({ searchParams }: PageProps<"/[lang]/create">) {
  const [styleMessages, generator, copy, to] = await Promise.all([
    getMessages(codeStyle), getMessages(generatorMessages), getMessages(siteMessages), getHref(),
  ]);
  const c = copy.create;
  const locale = await getLocale();
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/")} className={navLinkClass}>
          {c.free}
        </Link>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {c.codes}
        </Link>
      </SiteHeader>
      <main className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-6 py-14 lg:grid-cols-[1fr_420px]">
        <section className="flex flex-col gap-6">
          <h1 className="font-display text-[34px] leading-tight font-semibold sm:text-5xl">
            {format(c.createTitle, { price: codePrice(locale) })}
          </h1>
          <Suspense>
            <CanceledNotice searchParams={searchParams} />
          </Suspense>
          <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
            {/* The paid form streams after the credit lookup. Reserve its space so
                the mobile reassurance card cannot jump through the viewport. */}
            <Suspense fallback={<CreateFormFallback label={copy.formUi.loading} />}>
              <FormWithCredits styleMessages={styleMessages} generator={generator} />
            </Suspense>
          </div>
        </section>
        <aside className="flex flex-col gap-4 self-start rounded-card border-2 border-evergreen bg-surface p-7">
          <div className="flex items-start gap-3">
            <ShieldIcon />
            <strong className="text-lg font-semibold text-evergreen-deep">
              {c.createPromise}
            </strong>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-ink-soft">
            <li>{c.createEdit}</li>
            <li>{c.createNoSub}</li>
            <li>{c.createDownload}</li>
            <li>{c.createManage}</li>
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

/** Non-interactive fallback: only the resolved form owns inputs or actions. */
function CreateFormFallback({ label }: { label: string }) {
  return (
    <div role="status" className="min-h-[1280px] text-sm text-muted sm:min-h-[900px]">
      {label}
      <div aria-hidden="true" className="mt-5 flex flex-col gap-5">
        <div className="h-28 rounded-control bg-ground" />
        <div className="h-24 rounded-control bg-ground" />
        <div className="h-24 rounded-control bg-ground" />
        <div className="h-80 rounded-control bg-ground" />
      </div>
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
  const [copy, locale] = await Promise.all([getMessages(siteMessages), getLocale()]);
  const form = { price: codePrice(locale), styleMessages, sampleText: SAMPLE_QR_TEXT, copy: copy.formUi, locale, generator };
  if (count === 0) return <CreateForm {...form} />;
  const t = await getMessages(packsMessages);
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
