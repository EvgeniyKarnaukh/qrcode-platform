import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { apiUsageToday, listApiKeys, listWebhooks } from "@/modules/api/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { format, formatDate, formatNumber } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import messages from "@/messages/api";
import chromeCopy from "@/messages/site-chrome";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { accountHeading } from "@/app/_components/chrome-classes";
import { ApiBoard } from "./api-forms";

export function generateMetadata() { return seoMetadata("/dashboard/api"); }

export default async function ApiPage() {
  const { dashboard: t } = await getMessages(messages);
  return <div className="flex flex-col bg-white">
    <div className="flex min-h-dvh flex-col">
      <AccountHeader active="api" />
      <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
        <Suspense fallback={<><Heading /><p className="mt-2 text-muted">{t.loading}</p></>}><Content /></Suspense>
      </main>
      <Landscape />
    </div>
    <SiteFooter languages />
  </div>;
}

function Heading({ docs }: { docs?: { href: string; label: string } }) {
  return <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
    <h1 className={accountHeading} tabIndex={-1} data-account-fallback>API</h1>
    {docs && <Link href={docs.href} className="inline-flex min-h-11 items-center font-semibold text-evergreen-deep no-underline">{docs.label}</Link>}
  </div>;
}

async function Content() {
  const [user, locale, to, { dashboard: t }, chrome] = await Promise.all([getCurrentUser(), getLocale(), getHref(), getMessages(messages), getMessages(chromeCopy)]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/api"))}`);
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "api.manage")) return <><Heading /><p data-testid="api-no-role" className="mt-6 text-muted">{t.noRole}</p></>;
  const entitlements = await getEntitlements(account.accountId);
  if (!can(entitlements, "api")) return <><Heading /><p data-testid="api-not-included" className="mt-6 text-muted">{t.notIncluded} <Link href={to("/pricing")} className="underline">{t.seePlans}</Link></p></>;
  const [keys, webhooks, usage] = await Promise.all([listApiKeys(account), listWebhooks(account), apiUsageToday(account.accountId)]);
  const limit = entitlements.limits.apiRequestsPerDay;
  const percent = usage > 0 ? Math.max(2, Math.min(100, 100 * usage / limit)) : 0;
  return <><Heading docs={{ href: to("/developers"), label: t.documentation }} /><ApiBoard key={account.accountId} t={t} closeText={chrome.close}
    usage={format(t.usage, { used: formatNumber(locale, usage), limit: formatNumber(locale, limit) })} percent={percent}
    keys={keys.map(key => ({ id: key.id, name: key.name, prefix: key.displayPrefix, detail: key.lastUsedAt ? format(t.lastUsed, { date: formatDate(locale, key.lastUsedAt) }) : t.neverUsed }))}
    hooks={webhooks.map(hook => ({ id: hook.id, name: hook.url.replace(/^https:\/\//, ""), enabled: hook.enabled,
      detail: !hook.enabled ? t.off : hook.lastDeliveryAt ? format(t.lastDelivery, { date: formatDate(locale, hook.lastDeliveryAt), status: hook.lastStatus ?? 0 }) : t.firstReport }))} /></>;
}
