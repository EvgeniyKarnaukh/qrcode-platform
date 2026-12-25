import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import siteMessages from "@/messages/site";
import receiptCatalog from "@/messages/receipts";
import { getScanTotals } from "@/modules/analytics/server";
import { getCurrentUser } from "@/modules/auth/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { loadDesigns } from "@/modules/files/server";
import { format, formatDate, formatParts, plural } from "@/modules/i18n";
import { getHref, getLocale } from "@/modules/i18n/server";
import analyticsMessages from "@/messages/analytics";
import { searchDashboardCodes, listCodeLabels, accountHasCodes, shortLinkPartsFor, getOwnedCodes } from "@/modules/codes/server";
import { getAccountContext, hasPermission, listAccountsForUser, listClients, listOpenTransfers } from "@/modules/workspaces/server";
import { hostedContentFor, filtersActive, isLabelId, parseCodeFilters, type CodeFilters } from "@/modules/codes";
import generatorMessages from "@/messages/generator";
import { inputFromHosted } from "@/app/_lib/hosted-input";
import { getMessages } from "@/modules/i18n/server";
import { parseQrStyle } from "@/modules/qr-render";
import codeStyle from "@/messages/code-style";
import { buttonPrimary, navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { requestOrigin } from "@/app/_lib/origin";
import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { CompactRow } from "./compact-row";
import { CodeCard } from "./code-card";
import { YourData } from "./your-data";
import { CreditsBar, MakeManyLink } from "./credits-bar";
import { currentSubscriptionFor } from "@/modules/billing/server";
import pricingMessages from "@/messages/pricing";
import { SubscriptionCard } from "./subscription-card";
import { manageSubscription } from "./billing-actions";
import dashboardMessages from "@/messages/dashboard";
import { CodeFilterBar, CodeOrganization, ManageLabels } from "./organization";
import teamCopy from "@/messages/dashboard-team";
import workspaceCopy from "@/messages/workspaces";
import domainCopy from "@/messages/domains";
import { customDomainsEnabled, listActiveHosts } from "@/modules/domains/server";
import { CodeAddress } from "./domains/domain-forms";
import brandKitMessages from "@/messages/brand-kits";
import apiMessages from "@/messages/api";
import { AccountSwitcher, AssignClient, CancelTransfer, TransferForm } from "./team/workspace-controls";

export function generateMetadata() {
  return seoMetadata("/dashboard");
}

export default async function DashboardPage({ searchParams }: PageProps<"/[lang]/dashboard">) {
  const [copy, locale] = await Promise.all([getMessages(siteMessages), getLocale()]);
  const t = copy.dashboardUi;
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Suspense><DashboardNav /></Suspense>
        <form action={`/auth/sign-out?lang=${locale}`} method="post">
          <button type="submit" className={`${navLinkClass} cursor-pointer`}>
            {t.signOut}
          </button>
        </form>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1000px] flex-col gap-3.5 px-4 sm:px-6 py-6 sm:py-12">
        <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
          <Codes searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function DashboardNav() {
  const [user, copy, receipt, to] = await Promise.all([getCurrentUser(), getMessages(siteMessages), getMessages(receiptCatalog), getHref()]);
  if (!user) return null;
  const account = await getAccountContext(user.id, user.email);
  return <>
    {account.isOwner && <Link href={to("/create")} className={navLinkClass}>{copy.dashboardUi.new}</Link>}
    {hasPermission(account, "codes.create") && <MakeManyLink />}
    {account.isOwner && <Link href={to("/dashboard/receipts")} className={navLinkClass}>{receipt.nav}</Link>}
  </>;
}

async function Codes({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getCurrentUser();
  if (!user) {
    const to = await getHref();
    redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard"))}`);
  }
  // Team members work in the account they chose (ADR 0010); everyone else in their own.
  const account = await getAccountContext(user.id, user.email);
  // Finishes codes paid with a credit whose request was cut off midway.
  if (hasPermission(account, "codes.create")) await finishCodesPaidWithCredits(account.accountId);
  const params = await searchParams;
  const filters: CodeFilters = parseCodeFilters(params);
  const clientFilter = isLabelId(params.client) ? params.client : "";
  const filtered = filtersActive(filters) || Boolean(clientFilter);
  const [allCodes, labels, organizationCopy, origin, styleMessages, scans, ta, locale, to, generator, accounts, clientResult, transfers, team, workspace, hosts, domainText, kits, api] = await Promise.all([
    searchDashboardCodes(account.accountId, filters),
    listCodeLabels(account.accountId),
    getMessages(dashboardMessages),
    requestOrigin(),
    getMessages(codeStyle),
    getScanTotals(account.accountId, 30),
    getMessages(analyticsMessages),
    getLocale(),
    getHref(),
    getMessages(generatorMessages),
    listAccountsForUser(user.id, user.email),
    listClients(account, { includeArchived: true }),
    listOpenTransfers(account),
    getMessages(teamCopy),
    getMessages(workspaceCopy),
    listActiveHosts(account.accountId),
    getMessages(domainCopy),
    getMessages(brandKitMessages),
    getMessages(apiMessages),
  ]);
  const copy = (await getMessages(siteMessages)).dashboardUi;
  if (!hasPermission(account, "codes.read")) return <p role="alert">{team.notAllowed}</p>;
  const transferCodes = transfers.length ? await getOwnedCodes(account.accountId, transfers.map(transfer => transfer.codeId)) : [];
  const clients = clientResult.ok ? clientResult.clients : [];
  const clientOptions = clients.map(({ id, name, archived }) => ({ id, name, archived }));
  const clientsIncluded = clientResult.ok && clientResult.included;
  const codes = clientFilter ? allCodes.filter(c => c.clientId === clientFilter) : allCodes;
  const accountEmail = accounts.find(a => a.accountId === account.accountId)?.ownerEmail ?? user.email;
  const canCreate = hasPermission(account, "codes.create");
  const accountHeader = <header className="flex flex-col gap-3">
    {accounts.length > 1 && <AccountSwitcher key={account.accountId} accounts={accounts} current={account.accountId} href={to("/dashboard")} roles={workspace.roles} t={team} />}
    <nav aria-label={copy.title} className="-mx-2 flex flex-wrap gap-x-1 sm:-mx-3 sm:gap-x-3">
      <Link data-testid="dashboard-team-link" className={navLinkClass} href={to("/dashboard/team")}>{team.team}</Link>
      <Link data-testid="dashboard-clients-link" className={navLinkClass} href={to("/dashboard/clients")}>{team.clients}</Link>
      {customDomainsEnabled() && <Link data-testid="dashboard-domains-link" className={navLinkClass} href={to("/dashboard/domains")}>{domainText.nav}</Link>}
      <Link data-testid="dashboard-kits-link" className={navLinkClass} href={to("/dashboard/brand-kits")}>{kits.heading}</Link>
      {hasPermission(account, "api.manage") && <Link data-testid="dashboard-api-link" className={navLinkClass} href={to("/dashboard/api")}>{api.dashboard.title}</Link>}
    </nav>
  </header>;
  const visible = codes.filter((c) => c.status !== "archived");
  const archived = codes.filter((c) => c.status === "archived");

  const hasCodes = codes.length > 0 || (filtered && await accountHasCodes(account.accountId));
  const canEdit = hasPermission(account, "codes.edit");
  if (!hasCodes && !filtered && labels.length === 0) {
    return (
      <>
      {accountHeader}
      {account.isOwner && <Suspense><SubscriptionBlock userId={user.id} /></Suspense>}
      <CreditsBar userId={account.accountId} canCreate={canCreate} isOwner={account.isOwner} />
      <p className="break-all text-sm text-muted">{format(copy.signedIn, { email: user.email })}</p>
      <div className="min-w-0 rounded-card border border-line bg-surface">
        <CodeFilterBar key={account.accountId} filters={filters} labels={labels} href={to("/dashboard")} t={organizationCopy} />
        {canEdit && <ManageLabels labels={labels} t={organizationCopy} />}
      </div>
      <div className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-5 sm:p-8">
        <p className="text-muted">
          {formatParts(copy.empty, { email: <strong key="email" className="text-ink">{accountEmail}</strong> })}
        </p>
        {account.isOwner && <Link href={to("/create")} className={buttonPrimary}>
          {copy.make}
        </Link>}
      </div>
      <YourData />
      </>
    );
  }

  const designs = await loadDesigns(codes.map((c) => c.style));
  const styles = new Map(codes.map((c, i) => [c.id, parseQrStyle(designs[i])]));

  const toCard = (c: (typeof codes)[number]) => {
    const hosted = c.contentType === "url" ? null : hostedContentFor(c.contentType, c.destination);
    return {
    id: c.id,
    content: hosted ? inputFromHosted(hosted) : undefined,
    slug: c.slug,
    name: c.name,
    destination: c.destination,
    status: c.status,
    ...shortLinkPartsFor(origin, c),
    style: styles.get(c.id)!,
    createdAt: c.createdAt,
    scans: {
      label: c.analyticsEnabled ? plural(locale, scans.get(c.id) ?? 0, ta.compactScanPeriod) : ta.cardCountingOff,
      summary: c.analyticsEnabled ? plural(locale, scans.get(c.id) ?? 0, ta.compactScans) : ta.cardCountingOff,
      href: to(`/dashboard/scans/${c.id}`),
      linkText: ta.cardStats,
    },
  };
  };

  const renderCard = (c: (typeof codes)[number]) => (
    <CodeCard key={c.id} code={toCard(c)} styleMessages={styleMessages} copy={copy} generator={generator} pictureAlt={format(copy.codeAlt, { link: shortLinkPartsFor(origin, c).link })} canEdit={canEdit}>
      <CodeOrganization codeId={c.id} assigned={{ folderId: c.folderId, folderName: c.folderName, tagIds: c.tagIds, tagNames: c.tagNames }}
        labels={labels} editable={canEdit} t={organizationCopy} />
      {(clientsIncluded || c.clientId) && <CompactRow icon="folder" title={team.clientLabel} testId="code-client-toggle"
        value={<span data-testid="code-client">{clients.find(client => client.id === c.clientId)?.name ?? team.noClient}</span>}>
        {canEdit && (c.status === "active" || c.status === "archived") && (clientsIncluded || c.clientId) &&
          <AssignClient key={`${c.id}:${c.clientId}`} codeId={c.id} current={c.clientId} clients={clientOptions} included={clientsIncluded} t={team} />}
      </CompactRow>}
      {canEdit && (hosts.length > 0 || c.linkHost) && (c.status === "active" || c.status === "archived") &&
        <CompactRow icon="link" title={domainText.addressLabel} value={c.linkHost ?? "ltqr.net"} testId="code-address-toggle"><CodeAddress codeId={c.id} current={c.linkHost} hosts={hosts} t={domainText} saveText={copy.save} /></CompactRow>}
      {hasPermission(account, "codes.transfer") && (c.status === "active" || c.status === "archived") &&
        !transfers.some(transfer => transfer.codeId === c.id) && <TransferForm codeId={c.id} t={team} />}
    </CodeCard>
  );

  return (
    <>
      {accountHeader}
      {account.isOwner && <Suspense><SubscriptionBlock userId={user.id} /></Suspense>}
      <CreditsBar userId={account.accountId} canCreate={canCreate} isOwner={account.isOwner} />
      <p className="break-all text-sm text-muted">{format(copy.signedIn, { email: user.email })}</p>
      <div className="min-w-0 rounded-card border border-line bg-surface">
      <CodeFilterBar key={account.accountId} filters={filters} labels={labels} href={to("/dashboard")} t={organizationCopy}
        clientFilter={clientsIncluded || clientFilter || clients.length ? { value: clientFilter, clients: clientOptions, label: team.clientLabel, all: team.allClients } : undefined} />
      {canEdit && <ManageLabels labels={labels} t={organizationCopy} />}
      </div>
      <div className="flex min-w-0 items-center justify-between gap-2">
      <p role="status" data-testid="code-results" data-count={codes.length} className="text-sm text-muted">
        {codes.length === 0 ? organizationCopy.noResults : format(organizationCopy.results, { count: codes.length })}
      </p>
      {hasCodes && <a data-testid="download-all" href={to("/dashboard/export")} className={quietLinkClass} download>
        <Icon name="download" /><span>{copy.downloadAll}<span className="sr-only"> (ZIP)</span></span>
      </a>}
      </div>
      {transfers.length > 0 && <section className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
        <h2 className="text-lg font-semibold">{team.openTransfers}</h2>
        {transfers.map(transfer => <div key={transfer.id} className="flex flex-col gap-1">
          <p className="font-medium break-words">{transferCodes.find(c => c.id === transfer.codeId)?.name ?? transferCodes.find(c => c.id === transfer.codeId)?.slug ?? transfer.codeId}</p>
          <CancelTransfer transfer={transfer} date={formatDate(locale, transfer.expiresAt)} t={team} />
        </div>)}
      </section>}
      {visible.map(renderCard)}
      {archived.length > 0 ? (
        <details open={filtered || undefined} className="flex flex-col gap-4">
          <summary className="cursor-pointer py-2 font-medium">{format(copy.archived, { count: archived.length })}</summary>
          <div className="mt-3.5 flex flex-col gap-3.5">
            {archived.map(renderCard)}
          </div>
        </details>
      ) : null}
      <YourData />
    </>
  );
}

/** Billing is personal to the signed-in user, never the selected workspace.
 *  A failure to load billing details does not prevent access to existing codes. */
async function SubscriptionBlock({ userId }: { userId: string }) {
  const [sub, t, locale, to] = await Promise.all([
    currentSubscriptionFor(userId).catch((error) => {
      console.error("[dashboard] subscription details failed", error);
      return null;
    }),
    getMessages(pricingMessages), getLocale(), getHref(),
  ]);
  if (!sub) return null;
  const { plan, period, status, currentPeriodEnd, cancelAtPeriodEnd } = sub;
  return <SubscriptionCard sub={{ plan, period, status, currentPeriodEnd, cancelAtPeriodEnd }} name={t.subs[plan].name} t={t.subscription} locale={locale}
    action={manageSubscription.bind(null, to("/dashboard"))} />;
}
