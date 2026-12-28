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
import { formatDate, formatParts, plural } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/packs";
import reportCopy from "@/messages/bulk-report";
import dashCopy from "@/messages/dashboard";
import chromeCopy from "@/messages/site-chrome";
import { accountHeading, accountPrimary } from "@/app/_components/chrome-classes";
import { SiteFooter, LogoMark } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { Icon } from "@/app/_components/icon";
import { BulkForm, BatchFiles } from "./bulk-form";

export function generateMetadata() { return seoMetadata("/dashboard/bulk"); }
const mainClass = "mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function BulkPage({ searchParams }: PageProps<"/[lang]/dashboard/bulk">) {
  const { bulk: t } = await getMessages(messages);
  return <div className="flex flex-col bg-white"><div className="flex min-h-dvh flex-col">
    <Suspense fallback={<><AccountHeader loading /><div className={mainClass}><h1 className={accountHeading}>{t.title}</h1><p className="text-muted">{t.loading}</p></div></>}>
      <Content searchParams={searchParams} />
    </Suspense>
    <Landscape />
  </div><SiteFooter languages /></div>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/[lang]/dashboard/bulk">["searchParams"] }) {
  const [user, { bulk: t }, { bulk: b, download: d }, team, dash, chrome, locale, to, { batch }] = await Promise.all([
    getCurrentUser(), getMessages(messages), getMessages(reportCopy), getMessages(teamCopy), getMessages(dashCopy), getMessages(chromeCopy),
    getLocale(), getHref(), searchParams,
  ]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/bulk"))}`);
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.create")) return <><AccountHeader /><main className={mainClass}><h1 className={accountHeading}>{t.title}</h1><p data-testid="bulk-not-allowed" role="alert" className="mt-4 text-alert">{team.notAllowed}</p></main></>;
  await finishCodesPaidWithCredits(account.accountId);
  const batchId = typeof batch === "string" && UUID.test(batch) ? batch : null;
  const [balance, batchCount, batches] = await Promise.all([
    creditBalance(account.accountId), batchId ? countCodesInBatch(account.accountId, batchId) : 0, listRecentBatches(account.accountId),
  ]);
  const back = { text: t.title, href: to("/dashboard/bulk") };
  if (batchId && batchCount > 0) return <><AccountHeader parent={back} /><main className={mainClass}>
    <Link href={back.href} className="mb-6 hidden min-h-11 items-center gap-1 font-medium text-muted no-underline sm:inline-flex"><Icon name="chevron-left" />{t.title}</Link>
    <BatchFiles count={batchCount} batch={batchId} locale={locale} b={b} d={d} close={chrome.close} exportHref={to("/dashboard/export")} logo={<LogoMark />} />
  </main></>;
  const earlier = batches.length ? <section className="space-y-3 pt-2">
    <h2 className="text-[19px] font-semibold">{d.earlier}</h2>
    <ul className="divide-y divide-line border-y border-line" data-testid="earlier-lists">
      {batches.map(item => <li key={item.batchId}><Link data-testid="bulk-earlier-row" className="flex min-h-14 items-center gap-3 py-3 no-underline" href={`${to("/dashboard/bulk")}?batch=${item.batchId}`}>
        <span className="flex-1 font-medium">{plural(locale, item.count, dash.codeCount)}</span><span className="text-[15px] text-muted">{formatDate(locale, item.createdAt)}</span><Icon name="chevron-right" className="text-muted" />
      </Link></li>)}
    </ul>
  </section> : null;
  return <><AccountHeader /><main className={mainClass}>
    {balance > 0 ? <BulkForm balance={balance} locale={locale} t={t} b={b} close={chrome.close} notAllowed={team.notAllowed} buyHref={account.isOwner ? to("/packs") : undefined} earlier={earlier} logo={<LogoMark />} />
      : <div className="space-y-5"><h1 className={accountHeading}>{t.title}</h1><p className="text-muted">{account.isOwner ? formatParts(t.noCredits, { link: t.buyLink }) : team.noCredits}</p>
        {account.isOwner && <Link href={to("/packs")} data-testid="bulk-buy-credits" className={accountPrimary}>{t.buyLink}</Link>}{earlier}</div>}
  </main></>;
}
