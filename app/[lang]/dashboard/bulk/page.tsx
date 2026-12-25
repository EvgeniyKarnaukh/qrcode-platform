import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import teamCopy from "@/messages/dashboard-team";
import { creditBalance } from "@/modules/billing/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { countCodesInBatch, listRecentBatches } from "@/modules/codes/server";
import { formatDate, formatParts, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PacksMessages } from "@/messages/packs";
import reportCopy from "@/messages/bulk-report";
import { REPORT_NAME_MAX } from "@/app/_lib/bulk-report";
import { inputClass } from "@/app/_components/chrome-classes";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { BulkForm } from "./bulk-form";

export function generateMetadata() {
  return seoMetadata("/dashboard/bulk");
}

export default async function BulkPage({ searchParams }: PageProps<"/[lang]/dashboard/bulk">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={`${quietLinkClass} px-2`}><Icon name="chevron-right" className="rotate-180" />
          {t.nav.myCodes}
        </Link>
        <Suspense><BuyPackLink /></Suspense>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12">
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
  return account.isOwner ? <Link href={to("/packs")} className={`${quietLinkClass} px-2`}>{t.nav.buyPack}<Icon name="chevron-right" /></Link> : null;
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
  const { batch } = await searchParams;
  await finishCodesPaidWithCredits(account.accountId);
  const balance = await creditBalance(account.accountId);
  const batchId = typeof batch === "string" && UUID.test(batch) ? batch : null;
  const [{ download: d }, batchCount, batches] = await Promise.all([
    getMessages(reportCopy),
    batchId ? countCodesInBatch(account.accountId, batchId) : 0,
    listRecentBatches(account.accountId),
  ]);
  const earlier = batches.filter((b) => b.batchId !== batchId);

  return (
    <>
      {batchId && batchCount > 0 ? (
        <section data-testid="bulk-ready" data-count={batchCount} className="flex flex-col gap-4 rounded-card border-2 border-evergreen bg-surface p-4 sm:p-6">
          <h2 className="text-xl font-semibold text-evergreen-deep">{plural(locale, batchCount, t.readyTitle)}</h2>
          <p className="text-ink-soft">{d.readyBody}</p>
          <form action={to("/dashboard/export")} method="get" className="flex flex-col gap-4">
            <input type="hidden" name="batch" value={batchId} />
            <fieldset className="grid gap-4 sm:grid-cols-2" aria-describedby="report-help">
              <legend className="mb-2 text-sm font-medium">{d.reportTitle}</legend>
              <label className="flex flex-col gap-2 text-sm">
                {d.project}
                <input name="project" data-testid="report-project" maxLength={REPORT_NAME_MAX} autoComplete="off" className={inputClass} />
              </label>
              <label className="flex flex-col gap-2 text-sm">
                {d.customer}
                <input name="customer" data-testid="report-customer" maxLength={REPORT_NAME_MAX} autoComplete="off" className={inputClass} />
              </label>
              <p id="report-help" className="text-sm text-muted sm:col-span-2">{d.reportHelp}</p>
            </fieldset>
            <div className="flex flex-wrap gap-3">
              <button type="submit" data-testid="download-batch-zip" className={`${buttonPrimary} gap-2`}>
                <Icon name="download" />{t.downloadZip}
              </button>
              <button type="submit" name="file" value="report" data-testid="download-batch-report" className={quietLinkClass}>
                <Icon name="download" />{d.reportOnly}
              </button>
              <Link href={to("/dashboard")} className={quietLinkClass}>
                {t.goToCodes}<Icon name="chevron-right" />
              </Link>
            </div>
          </form>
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

      <div className="rounded-card border border-line bg-surface p-4 sm:p-8">
        <BulkForm balance={balance} locale={locale} t={t.form} notAllowed={team.notAllowed} />
      </div>

      {earlier.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{d.earlier}</h2>
          <p className="text-ink-soft">{d.earlierHelp}</p>
          <ul data-testid="earlier-lists" className="flex flex-col gap-1">
            {earlier.map((b) => (
              <li key={b.batchId}>
                <Link href={`${to("/dashboard/bulk")}?batch=${b.batchId}`} className={quietLinkClass}>
                  {plural(locale, b.count, d.list, { date: formatDate(locale, b.createdAt) })}<Icon name="chevron-right" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
