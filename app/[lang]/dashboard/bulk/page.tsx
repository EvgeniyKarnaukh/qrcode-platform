import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import teamCopy from "@/messages/dashboard-team";
import { creditBalance } from "@/modules/billing/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { formatParts, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PacksMessages } from "@/messages/packs";
import { buttonPrimary, buttonSecondary, navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { BulkForm } from "./bulk-form";

export function generateMetadata() {
  return seoMetadata("/dashboard/bulk");
}

export default async function BulkPage({ searchParams }: PageProps<"/[lang]/dashboard/bulk">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {t.nav.myCodes}
        </Link>
        <Suspense><BuyPackLink /></Suspense>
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

async function BuyPackLink() {
  const [user, t, to] = await Promise.all([getCurrentUser(), getMessages(messages), getHref()]);
  if (!user) return null;
  const account = await getAccountContext(user.id, user.email);
  return account.isOwner ? <Link href={to("/packs")} className={navLinkClass}>{t.nav.buyPack}</Link> : null;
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
  const account = await getAccountContext(user.id, user.email);
  const team = await getMessages(teamCopy);
  if (!hasPermission(account, "codes.create")) return <p data-testid="bulk-not-allowed" role="alert">{team.notAllowed}</p>;
  const { batch, made } = await searchParams;
  await finishCodesPaidWithCredits(account.accountId);
  const balance = await creditBalance(account.accountId);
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
          : !account.isOwner ? team.noCredits : formatParts(t.noCredits, {
              link: (
                <Link key="link" href={to("/packs")} className="font-semibold underline underline-offset-4">
                  {t.buyLink}
                </Link>
              ),
            })}
      </p>

      <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
        <BulkForm balance={balance} locale={locale} t={t.form} notAllowed={team.notAllowed} />
      </div>
    </>
  );
}
