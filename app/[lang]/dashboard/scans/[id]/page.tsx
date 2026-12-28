import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ADVANCED_PERIODS, PERIODS, parseAdvancedPeriod, parsePeriod } from "@/modules/analytics";
import { getAdvancedCodeStats, getCodeStats, getDigestEnabled } from "@/modules/analytics/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type AnalyticsMessages } from "@/messages/analytics";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { Icon } from "@/app/_components/icon";
import { ScansControls } from "./scans-controls";
import chromeCopy from "@/messages/site-chrome";
import dashboardCopy from "@/messages/dashboard";

export function generateMetadata() {
  return seoMetadata("/dashboard/scans/[id]");
}

const mainClass = "mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16";
export default async function ScansPage({ params, searchParams }: PageProps<"/[lang]/dashboard/scans/[id]">) {
  const t = await getMessages(messages);
  return <div className="flex flex-col bg-white"><div className="flex min-h-dvh flex-col">
    <Suspense fallback={<><AccountHeader active="codes" loading /><div className={mainClass}><p>{t.loading}</p></div></>}>
      <Stats params={params} searchParams={searchParams} t={t} />
    </Suspense>
    <Landscape />
  </div><SiteFooter languages /></div>;
}

async function Stats({
  params,
  searchParams,
  t,
}: Pick<PageProps<"/[lang]/dashboard/scans/[id]">, "params" | "searchParams"> & { t: AnalyticsMessages }) {
  const [{ id }, query, user, locale, to] = await Promise.all([params, searchParams, getCurrentUser(), getLocale(), getHref()]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/scans/${id}`))}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.read")) notFound();
  const advanced = can(await getEntitlements(account.accountId), "advanced_stats");
  const period = advanced ? parseAdvancedPeriod(query.days) : parsePeriod(query.days);
  const [result, digestOn] = await Promise.all([
    advanced ? getAdvancedCodeStats(account.accountId, id, parseAdvancedPeriod(query.days)) : getCodeStats(account.accountId, id, parsePeriod(query.days)).then(r => r ? { ...r, comparison: null } : null),
    getDigestEnabled(user.id),
  ]);
  if (!result) notFound();
  const { code, stats } = result;
  const name = code.name ?? code.slug;
  const [chrome, dash] = await Promise.all([getMessages(chromeCopy), getMessages(dashboardCopy)]);
  const back = { text: t.backToCode, href: to(`/dashboard/codes/${id}`) };
  return <><AccountHeader active="codes" parent={back} /><main className={mainClass}>
    <Link href={back.href} data-testid="scans-back" className="mb-3 hidden min-h-11 items-center gap-1 font-medium text-muted no-underline sm:inline-flex"><Icon name="chevron-left" />{back.text}</Link>
    <ScansControls id={id} name={name} counting={code.analyticsEnabled} digestOn={digestOn}
      editable={hasPermission(account, "codes.edit")} stats={stats} comparison={result.comparison}
      periods={advanced ? ADVANCED_PERIODS : PERIODS} period={period} advanced={advanced}
      pageHref={to(`/dashboard/scans/${id}`)} csvHref={to(`/dashboard/scans/${id}/daily-csv?days=${period}`)} pricingHref={to("/pricing")}
      t={t} locale={locale} close={chrome.close} keep={dash.keep} failed={dash.failed} />
  </main></>;
}
