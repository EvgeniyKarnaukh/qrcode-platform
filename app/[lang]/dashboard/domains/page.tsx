import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter, LogoMark } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { accountHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import messages from "@/messages/domains";
import chromeCopy from "@/messages/site-chrome";
import { getCurrentUser } from "@/modules/auth/server";
import { listDomains } from "@/modules/domains/server";
import { format, formatNumber } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { AddAnother, DomainPromise, DomainScreen, DomainStart, ResetAddresses } from "./domain-board";

export function generateMetadata() { return seoMetadata("/dashboard/domains"); }

export default async function DomainsPage({ searchParams }: PageProps<"/[lang]/dashboard/domains">) {
  const t = await getMessages(messages);
  return <div className="flex flex-col bg-white">
    <div className="flex min-h-dvh flex-col">
      <Suspense fallback={<><AccountHeader active="domains" loading /><div className="mx-auto w-full max-w-[824px] px-5 pt-5 sm:px-8 sm:pt-14"><h1 className={accountHeading}>{t.heading}</h1><p className="text-muted">{t.loading}</p></div></>}>
        <Domains searchParams={searchParams} />
      </Suspense>
      <Landscape />
    </div>
    <SiteFooter languages />
  </div>;
}

async function Domains({ searchParams }: { searchParams: PageProps<"/[lang]/dashboard/domains">["searchParams"] }) {
  const [user, to, locale, t, chrome, query] = await Promise.all([getCurrentUser(), getHref(), getLocale(), getMessages(messages), getMessages(chromeCopy), searchParams]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/domains"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await listDomains(account);
  if (!result.ok) return <><AccountHeader active="domains" /><main className="mx-auto w-full max-w-[824px] px-5 pt-5 sm:px-8 sm:pt-14"><h1 className={accountHeading}>{t.heading}</h1><p role="alert" className="text-alert">{t.errors[result.error]}</p></main></>;
  const { included, editable, limit, domains } = result.view;
  const domain = domains.length === 1 ? domains[0] : domains.find(d => d.id === query.domain);
  const inUse = domains.some(d => d.codes > 0);
  const canAdd = editable && included && domains.length < limit;
  const list = domains.length > 1 && !domain;
  const showBack = domains.length > 1 && !!domain;
  const start = !domains.length && included;
  return <>
    <AccountHeader active="domains" parent={showBack ? "domains" : "codes"} />
    <main className={`mx-auto w-full px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16 ${domain ? "max-w-[704px]" : "max-w-[824px]"}`}>
      {showBack && <Link href={to("/dashboard/domains")} className="mb-4 hidden min-h-11 items-center gap-1 text-muted no-underline sm:inline-flex"><Icon name="chevron-left" />{t.nav}</Link>}
      {!included && domain && <p data-testid="domains-note" className="mb-5 text-muted">{t.upgrade} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>}
      {included && !list && <p data-testid="domains-usage" className="sr-only">{format(t.used, { used: formatNumber(locale, domains.length), limit: formatNumber(locale, limit) })}</p>}
      {included && domains.length >= limit && <p data-testid="domains-full" className="sr-only">{t.full}</p>}
      {start ? <DomainStart t={t} logo={<LogoMark />} manage={editable} /> : domain ?
        <DomainScreen key={domain.id} domain={domain} locale={locale} manage={editable} included={included} canAdd={canAdd} closeText={chrome.close} t={t} /> :
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className={accountHeading} tabIndex={-1} data-account-fallback>{t.heading}</h1>
            {canAdd && <AddAnother t={t} closeText={chrome.close} main />}
          </div>
          {!included && <p data-testid="domains-note" className="mb-5 text-muted">{t.upgrade} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>}
          {list && included && <p data-testid="domains-usage" className="mb-6 text-muted">{format(t.used, { used: formatNumber(locale, domains.length), limit: formatNumber(locale, limit) })}</p>}
          {list && <ul className="border-t border-line">
            {domains.map(d => {
              const state = d.broken ? "broken" : d.status;
              return <li key={d.id} className="border-b border-line">
                <Link data-testid="domain-row" href={`${to("/dashboard/domains")}?domain=${encodeURIComponent(d.id)}`} className="flex min-h-[72px] items-center justify-between gap-3 py-3 text-ink no-underline hover:text-evergreen">
                  <span className="min-w-0 [overflow-wrap:anywhere]"><span className="block text-[17px] font-semibold">{d.hostname}</span>
                    <span className={`text-[15px] ${state === "active" ? "text-evergreen" : state === "broken" ? "text-alert" : "text-muted"}`}>{t.status[state]}</span>
                  </span><Icon name="chevron-right" className="text-muted" />
                </Link>
              </li>;
            })}
          </ul>}
          {(included || domains.length > 0) && <div className="mt-6"><DomainPromise t={t} /></div>}
          {editable && <ResetAddresses locale={locale} t={t} show={inUse} />}
          {!editable && <p className="mt-3 text-muted">{t.readOnly}</p>}
        </>}
    </main>
  </>;
}
