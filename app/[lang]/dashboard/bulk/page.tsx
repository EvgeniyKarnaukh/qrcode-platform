import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { creditBalance } from "@/modules/billing/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { format, formatParts, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PacksMessages } from "@/messages/packs";
import { buttonPrimary, buttonSecondary, navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { site } from "@/app/_lib/site";
import { BulkForm } from "./bulk-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return { title: format(t.meta.bulkTitle, { brand: site.brandName }), robots: { index: false } };
}

export default async function BulkPage({ searchParams }: PageProps<"/[lang]/dashboard/bulk">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {t.nav.myCodes}
        </Link>
        <Link href={to("/packs")} className={navLinkClass}>
          {t.nav.buyPack}
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-6 py-12">
        <h1 className="font-display text-4xl font-semibold">{t.bulk.title}</h1>
        <Suspense fallback={<p className="text-muted">{t.bulk.loading}</p>}>
          <Content searchParams={searchParams} t={t.bulk} locale={locale} to={to} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Content({
  searchParams,
  t,
  locale,
  to,
}: {
  searchParams: PageProps<"/[lang]/dashboard/bulk">["searchParams"];
  t: PacksMessages["bulk"];
  locale: Locale;
  to: (path: string) => string;
}) {
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/bulk"))}`);
  const { batch, made } = await searchParams;
  await finishCodesPaidWithCredits(user.id);
  const balance = await creditBalance(user.id);
  const batchId = typeof batch === "string" && UUID.test(batch) ? batch : null;
  const madeCount = Number(typeof made === "string" ? made : 0) || 0;

  return (
    <>
      {batchId ? (
        <section className="flex flex-col gap-4 rounded-card border-2 border-evergreen bg-surface p-6">
          <h2 className="text-xl font-semibold text-evergreen-deep">
            {madeCount > 0 ? plural(locale, madeCount, t.readyTitle) : t.readyTitleUnknown}
          </h2>
          <p className="text-ink-soft">{t.readyBody}</p>
          <div className="flex flex-wrap gap-3">
            <a href={`${to("/dashboard/export")}?batch=${batchId}`} className={buttonPrimary} download>
              {t.downloadZip}
            </a>
            <Link href={to("/dashboard")} className={buttonSecondary}>
              {t.goToCodes}
            </Link>
          </div>
        </section>
      ) : null}

      <p className={`rounded-control px-4 py-3 ${balance > 0 ? "bg-evergreen-soft text-evergreen-ink" : "bg-alert-soft text-ink"}`}>
        {balance > 0
          ? plural(locale, balance, t.balance)
          : formatParts(t.noCredits, {
              link: (
                <Link key="link" href={to("/packs")} className="font-semibold underline underline-offset-4">
                  {t.buyLink}
                </Link>
              ),
            })}
      </p>

      <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
        <BulkForm balance={balance} locale={locale} t={t.form} />
      </div>
    </>
  );
}
