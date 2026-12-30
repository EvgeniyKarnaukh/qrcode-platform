import {requestNav} from "@/modules/pages/server";
import {connectionNav} from "@/modules/connections/server";
import connectionCopy from "@/messages/connections";
import requestCopy from "@/messages/requests";
import Link from "next/link";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission, listAccountsForUser, getTeam, listClients } from "@/modules/workspaces/server";
import { listActiveHosts, customDomainsEnabled } from "@/modules/domains/server";
import { listBrandKits } from "@/modules/brand-kits/server";
import { listCodeLabels, accountHasCodes } from "@/modules/codes/server";
import { currentSubscriptionFor } from "@/modules/billing/server";
import { getEntitlements } from "@/modules/entitlements/server";
import { can } from "@/modules/entitlements";
import { formatNumber, href, LOCALES, LOCALE_NAMES, plural } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import siteCopy from "@/messages/site";
import dashboardCopy from "@/messages/dashboard";
import teamCopy from "@/messages/dashboard-team";
import domainCopy from "@/messages/domains";
import kitCopy from "@/messages/brand-kits";
import chromeCopy from "@/messages/site-chrome";
import workspaceCopy from "@/messages/workspaces";
import pricingCopy from "@/messages/pricing";
import dataCopy from "@/messages/data-export";
import receiptCopy from "@/messages/receipts";
import { LanguageSwitcher } from "../language-switcher";
import { Icon } from "../icon";
import { AccountMenu } from "./account-menu";
import { AccountSwitcher } from "@/app/[lang]/dashboard/team/workspace-controls";
import { SubscriptionCard } from "@/app/[lang]/dashboard/subscription-card";

const languageOptions = LOCALES.map(lang => ({ lang, label: LOCALE_NAMES[lang], href: href(lang, "/") }));
export async function AccountMenuData({ root }: { root: boolean }) {
  const [user, to, locale, site, t, team, domains, kits, chrome, workspace, pricing, data, receipt] = await Promise.all([
    getCurrentUser(), getHref(), getLocale(), getMessages(siteCopy), getMessages(dashboardCopy), getMessages(teamCopy),
    getMessages(domainCopy), getMessages(kitCopy), getMessages(chromeCopy), getMessages(workspaceCopy), getMessages(pricingCopy), getMessages(dataCopy), getMessages(receiptCopy),
  ]);
  if (!user) return null;
  const account = await getAccountContext(user.id, user.email);
  const read = hasPermission(account, "codes.read");
  const [accounts, sub, labels, clients, people, hosts, brandKits, hasCodes, entitlements] = await Promise.all([
    listAccountsForUser(user.id, user.email),
    account.isOwner ? currentSubscriptionFor(user.id).catch(error => { console.error("[account] subscription unavailable", error); return null; }) : null,
    hasPermission(account, "codes.edit") ? listCodeLabels(account.accountId) : undefined,
    listClients(account).catch(() => null), getTeam(account).catch(() => null),
    customDomainsEnabled() ? listActiveHosts(account.accountId).catch(() => []) : [],
    listBrandKits(account).catch(() => null), read ? accountHasCodes(account.accountId).catch(() => false) : false,
    read ? getEntitlements(account.accountId).catch(() => null) : null,
  ]);
  const [requests,r]=await Promise.all([requestNav(account).catch(()=>({visible:false,newCount:0})),getMessages(requestCopy)]);
  const c=await getMessages(connectionCopy);
  const links = [
    ...(connectionNav(account)&&!requests.visible?[{href:to("/dashboard/connections"),label:c.title,testId:"dashboard-connections-link",icon:"link" as const}]:[]),
    ...(requests.visible?[{href:to("/dashboard/requests"),label:r.title,testId:"dashboard-requests-link",icon:"mail" as const,note:requests.newCount?plural(locale,requests.newCount,r.newCount):undefined}]:[]),
    { href: to("/dashboard/clients"), label: team.clients, testId: "dashboard-clients-link", icon: "briefcase" as const, note: clients?.ok && clients.included ? formatNumber(locale, clients.clients.filter(c => !c.archived).length) : undefined },
    { href: to("/dashboard/team"), label: team.team, testId: "dashboard-team-link", icon: "people" as const, note: people?.ok && people.team.teamIncluded ? plural(locale, people.team.members.filter(m => m.state === "joined").length + 1, t.people) : undefined },
    ...(customDomainsEnabled() ? [{ href: to("/dashboard/domains"), label: domains.nav, testId: "dashboard-domains-link", icon: "globe" as const, note: hosts.length === 1 ? hosts[0] : undefined }] : []),
    { href: to("/dashboard/brand-kits"), label: kits.heading, testId: "dashboard-kits-link", icon: "design" as const, note: brandKits?.ok && brandKits.view.included ? formatNumber(locale, brandKits.view.kits.length) : undefined },
    ...(hasPermission(account, "api.manage") ? [{ href: to("/dashboard/api"), label: "API", testId: "dashboard-api-link", icon: "code" as const }] : []),
  ];
  const downloadRow = "flex min-h-[50px] items-center gap-2 border-t border-line font-medium no-underline [overflow-wrap:anywhere]";
  const download = <>
    <p className="text-muted">{account.isOwner ? data.text : data.teamText}</p>
    <div>
      {hasCodes && <a data-testid="download-all" href={to("/dashboard/export")} download className={downloadRow}><Icon name="download" />{t.allPictures}</a>}
      <a href={to("/dashboard/export-data?format=csv")} download className={downloadRow} data-testid="export-codes-csv"><Icon name="download" />{data.codesCsv}</a>
      <a href={to("/dashboard/export-data?format=json")} download className={downloadRow} data-testid="export-codes-json"><Icon name="download" />{account.isOwner ? data.ordersJson : data.codesJson}</a>
      {entitlements && can(entitlements, "full_export") ? <a data-testid="export-scans-csv" href={to("/dashboard/export-data?format=scans-csv")} download className={downloadRow}><Icon name="download" />{data.scanHistoryCsv}</a>
        : <p data-testid="full-export-note" className="border-t border-line py-3 text-muted">{data.fullNote} <Link href={to("/pricing")} className="underline">{data.seePlans}</Link></p>}
    </div><p className="text-sm text-muted">{data.teamHint}</p>
  </>;
  return <AccountMenu key={account.accountId} t={t} email={user.email} closeText={site.dashboardUi.close} saveText={site.dashboardUi.save} links={links}
    receipts={account.isOwner ? { href: to("/dashboard/receipts"), label: receipt.nav, testId: "dashboard-receipts-link", icon: "receipt" as const } : undefined}
    signOut={site.dashboardUi.signOut} signOutAction={`/auth/sign-out?lang=${locale}`}
    languageLabel={chrome.language} language={<LanguageSwitcher row locale={locale} label={chrome.language} options={languageOptions} />}
    subscription={sub ? <SubscriptionCard sub={sub} name={pricing.subs[sub.plan].name} t={pricing.subscription} locale={locale} href={to("/dashboard/plan")} /> : undefined}
    switcher={accounts.length > 1 ? <AccountSwitcher key={account.accountId} accounts={accounts} current={account.accountId} href={to("/dashboard")} roles={workspace.roles} t={team} /> : undefined}
    labels={labels} download={download} root={root} />;
}
