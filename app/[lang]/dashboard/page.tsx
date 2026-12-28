import pageMessages from "@/messages/page";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import siteMessages from "@/messages/site";
import { getScanTotals } from "@/modules/analytics/server";
import { getCurrentUser } from "@/modules/auth/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { loadDesigns } from "@/modules/files/server";
import { format, formatDate, plural } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import analyticsMessages from "@/messages/analytics";
import { searchDashboardCodes, listCodeLabels, shortLinkPartsFor } from "@/modules/codes/server";
import { getAccountContext, hasPermission, listAccountsForUser, listClients, listOpenTransfers } from "@/modules/workspaces/server";
import { hostedContentFor, filtersActive, isLabelId, parseCodeFilters } from "@/modules/codes";
import generatorMessages from "@/messages/generator";
import { inputFromHosted } from "@/app/_lib/hosted-input";
import { createMatrix, parseQrStyle, styleEcc } from "@/modules/qr-render";
import { SiteFooter, LogoMark } from "@/app/_components/site-chrome";
import { requestOrigin } from "@/app/_lib/origin";
import { Icon } from "@/app/_components/icon";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { accountHeading } from "@/app/_components/chrome-classes";
import { StyledPicture } from "@/app/_components/style/styled-code";
import { creditBalance, currentSubscriptionFor } from "@/modules/billing/server";
import pricingMessages from "@/messages/pricing";
import packsMessages from "@/messages/packs";
import { PastDueWarning } from "./subscription-card";
import { manageSubscription } from "./billing-actions";
import dashboardMessages from "@/messages/dashboard";
import workspacesMessages from "@/messages/workspaces";
import { AccountNotice } from "./account-notice";
import teamCopy from "@/messages/dashboard-team";
import { ListControls, NewCode } from "./code-list-controls";

export function generateMetadata() { return seoMetadata("/dashboard"); }

export default async function DashboardPage({ searchParams }: PageProps<"/[lang]/dashboard">) {
  const { dashboardUi: copy } = await getMessages(siteMessages);
  return <div className="flex flex-col bg-white">
    <div className="flex min-h-dvh flex-col">
      <AccountHeader active="codes" root />
      <main className="mx-auto w-full max-w-[900px] px-5 pt-5 pb-12 sm:px-8 sm:pt-14 sm:pb-16">
        <Suspense fallback={<><h1 className={accountHeading}>{copy.title}</h1><p className="mt-4 text-muted">{copy.loading}</p></>}>
          <Codes searchParams={searchParams} />
        </Suspense>
      </main>
      <Landscape />
    </div>
    <SiteFooter languages />
  </div>;
}

async function Codes({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [user, to, copy, team, t, locale, params] = await Promise.all([
    getCurrentUser(), getHref(), getMessages(siteMessages).then(m => m.dashboardUi), getMessages(teamCopy),
    getMessages(dashboardMessages), getLocale(), searchParams,
  ]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard"))}`);
  const account = await getAccountContext(user.id, user.email);
  const canCreate = hasPermission(account, "codes.create");
  if (canCreate) await finishCodesPaidWithCredits(account.accountId);
  if (!hasPermission(account, "codes.read")) return <p role="alert">{team.notAllowed}</p>;
  const filters = parseCodeFilters(params);
  const clientFilter = isLabelId(params.client) ? params.client : "";
  const filtered = filtersActive(filters) || !!clientFilter;
  const [allCodes, labels, origin, scans, ta, generator, accounts, clientResult, transfers, balance, packs] = await Promise.all([
    searchDashboardCodes(account.accountId, filters), listCodeLabels(account.accountId), requestOrigin(),
    getScanTotals(account.accountId, 30), getMessages(analyticsMessages), getMessages(generatorMessages),
    listAccountsForUser(user.id, user.email), listClients(account, { includeArchived: true }), listOpenTransfers(account),
    creditBalance(account.accountId), getMessages(packsMessages),
  ]);
  const pageKind = (await getMessages(pageMessages)).kind;
  const clients = clientResult.ok ? clientResult.clients : [];
  const clientsIncluded = clientResult.ok && clientResult.included;
  const codes = clientFilter ? allCodes.filter(c => c.clientId === clientFilter) : allCodes;
  const visible = codes.filter(c => c.status !== "archived");
  const archived = codes.filter(c => c.status === "archived");
  const accountEmail = accounts.find(a => a.accountId === account.accountId)?.ownerEmail ?? user.email;
  const empty = codes.length === 0 && !filtered && labels.length === 0;
  const designs = await loadDesigns(codes.map(c => c.style));
  const styles = new Map(codes.map((c, i) => [c.id, parseQrStyle(designs[i])]));
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.folder) query.set("folder", filters.folder);
  if (filters.tag) query.set("tag", filters.tag);
  if (filters.status !== "all") query.set("status", filters.status);
  if (clientFilter) query.set("client", clientFilter);
  const newCode = (large = false) => <NewCode t={t} close={copy.close} one={account.isOwner ? to("/create") : undefined}
    many={canCreate ? to("/dashboard/bulk") : undefined} credit={balance > 0 ? plural(locale, balance, packs.credits.dashboardNote) : undefined}
    pack={account.isOwner && balance === 0 ? { href: to("/packs"), label: packs.credits.packsLink } : undefined} large={large} />;
  function row(c: typeof codes[number]) {
    const style = styles.get(c.id)!;
    const { qrText } = shortLinkPartsFor(origin, c);
    const hosted = c.contentType === "url" ? null : hostedContentFor(c.contentType, c.destination);
    const content = hosted ? inputFromHosted(hosted) : null;
    const destination = c.contentType === "page" ? pageKind : content ? `${generator.kinds[content.kind]}: ${content.summary}` : c.destination?.replace(/^https:\/\//, "");
    const stopped = c.status === "blocked" ? copy.blocked : c.status === "refunded" ? copy.refunded : c.status === "disputed" ? copy.disputed : null;
    const transfer = transfers.find(x => x.codeId === c.id);
    return <li key={c.id} data-testid="code-card" data-code-id={c.id} data-slug={c.slug} data-status={c.status} className="border-t border-line">
      <Link data-testid="code-open" href={`${to(`/dashboard/codes/${c.id}`)}${query.size ? `?${query}` : ""}`} 
        className="flex min-w-0 items-center gap-3 py-3.5 no-underline">
        <span aria-hidden="true" className="size-14 shrink-0 overflow-hidden rounded-lg sm:size-16" data-testid="code-thumb"><StyledPicture matrix={createMatrix(qrText, styleEcc(style, "Q"))} style={style} label="" className="max-h-full object-contain" /></span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[17px] font-semibold leading-snug [overflow-wrap:anywhere]">{c.name ?? c.slug}</span>
          <span className={`truncate text-[15px] ${stopped ? "text-alert" : "text-muted"}`}>{stopped ?? destination}</span>
          {transfer && <span className="text-[15px] text-muted [overflow-wrap:anywhere]" data-testid="pending-transfer">{format(team.pendingTransfer, { email: transfer.toEmail, date: formatDate(locale, transfer.expiresAt) })}</span>}
        </span>
        <span className="hidden w-[150px] shrink-0 truncate text-[15px] text-muted sm:block" title={c.folderName ?? undefined}>{c.folderName}</span>
        <span className="max-w-[26%] shrink-0 text-right text-[15px] text-muted [overflow-wrap:anywhere]">{c.analyticsEnabled ? plural(locale, scans.get(c.id) ?? 0, ta.compactScans) : ta.cardCountingOff}</span>
        <Icon name="chevron-right" className="text-muted" />
      </Link>
    </li>;
  }
  const notice = params.joined === "1" || params.received === "1" ? await getMessages(workspacesMessages) : null;
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className={accountHeading}>{copy.title}</h1>
      {!empty && newCode()}
    </div>
    {notice && <AccountNotice message={params.joined === "1" ? notice.inviteScreen.joined : notice.transfer.accepted} />}
    {account.isOwner && <Suspense><PaymentWarning userId={user.id} /></Suspense>}
    {!empty ? <>
      <div className="mt-4">
        <ListControls key={account.accountId} filters={filters} labels={labels} href={to("/dashboard")} t={t} close={copy.close}
          clientFilter={clientsIncluded || clientFilter || clients.length ? { value: clientFilter, clients, label: team.clientLabel, all: team.allClients } : undefined}
          count={{ value: filtered ? codes.length : visible.length, text: filtered ? codes.length ? plural(locale, codes.length, t.found) : t.noResults : plural(locale, visible.length, t.codeCount) }}
          credits={balance > 0 || !account.isOwner ? { value: balance, text: plural(locale, balance, t.creditsLeft) } : undefined} />
        {!account.isOwner && <p className="mt-2 text-[15px] text-muted [overflow-wrap:anywhere]">{format(t.inAccount, { email: accountEmail })}</p>}
      </div>
      {!!visible.length && <ul className="mt-5 border-b border-line">{visible.map(row)}</ul>}
      {!!archived.length && <details open={filtered || undefined} className="group/row border-b border-line">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-2 font-medium [&::-webkit-details-marker]:hidden">
          {format(copy.archived, { count: archived.length })}<Icon name="chevron-down" className="text-muted group-open/row:rotate-180" />
        </summary><ul>{archived.map(row)}</ul>
      </details>}
    </> : <div className="mx-auto mt-16 flex max-w-lg flex-col items-center gap-4 text-center">
      {!account.isOwner && <p className="text-muted [overflow-wrap:anywhere]">{format(t.inAccount, { email: accountEmail })}</p>}
      {balance > 0 || !account.isOwner ? <span data-testid="credits-balance" data-balance={balance} className="text-muted">{plural(locale, balance, t.creditsLeft)}</span> : null}
      {account.isOwner || canCreate ? <>
        <span aria-hidden="true" className="[&>svg]:size-24 sm:[&>svg]:size-28"><LogoMark /></span>
        <h2 className="font-display text-[40px] font-semibold leading-tight sm:text-[52px]">{t.emptyTitle}</h2><p className="text-muted">{t.emptyText}</p>{newCode(true)}
      </> : <p>{format(copy.empty, { email: accountEmail })}</p>}
    </div>}
  </>;
}

async function PaymentWarning({ userId }: { userId: string }) {
  const [sub, t, to] = await Promise.all([currentSubscriptionFor(userId).catch(error => {
    console.error("[dashboard] subscription details failed", error); return null;
  }), getMessages(pricingMessages), getHref()]);
  return sub?.status === "past_due" ? <PastDueWarning t={t.subscription} action={manageSubscription.bind(null, to("/dashboard"))} /> : null;
}
