import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LogoMark } from "../site-chrome";
import { AccountMenuData } from "./account-menu-data";
import { Icon } from "../icon";
import { site } from "@/app/_lib/site";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { customDomainsEnabled } from "@/modules/domains/server";
import { getMessages, getHref } from "@/modules/i18n/server";
import siteCopy from "@/messages/site";
import teamCopy from "@/messages/dashboard-team";
import domainCopy from "@/messages/domains";
import {requestNav} from "@/modules/pages/server";
import {plural} from "@/modules/i18n";
import {getLocale} from "@/modules/i18n/server";
import requestCopy from "@/messages/requests";
import connectionCopy from "@/messages/connections";
import {connectionNav} from "@/modules/connections/server";
import kitCopy from "@/messages/brand-kits";

type Tab = "codes" | "requests" | "connections" | "clients" | "team" | "domains" | "kits" | "api";
type TabLink = { id: Tab; text: string; href: string };
const tabHeight = "h-16";

/**
 * The signed-in sections share navigation, but the phone only shows the parent.
 * `loading`: the header of a waiting page. It holds the place of the account button without reading its data twice.
 * Such a page uses no <main>: while the answer streams in, both are in the document.
 * `backLink`: used instead of the phone's link to `parent`.
 */
export async function AccountHeader({ active, parent = "codes", backLink, root = false, loading = false }: { active?: Tab; root?: boolean; loading?: boolean; backLink?: ReactNode; parent?: Tab | { text: string; href: string } }) {
  const [to, s, t, d, k, r, c] = await Promise.all([
    getHref(), getMessages(siteCopy), getMessages(teamCopy), getMessages(domainCopy), getMessages(kitCopy),getMessages(requestCopy),getMessages(connectionCopy),
  ]);
  const tabs: TabLink[] = [
    { id: "codes", text: s.dashboardUi.title, href: to("/dashboard") },
    { id:"requests",text:r.title,href:to("/dashboard/requests") },
    {id:"connections",text:c.title,href:to("/dashboard/connections")},
    { id: "clients", text: t.clients, href: to("/dashboard/clients") },
    { id: "team", text: t.team, href: to("/dashboard/team") },
    { id: "domains", text: d.nav, href: to("/dashboard/domains") },
    { id: "kits", text: k.heading, href: to("/dashboard/brand-kits") },
    { id: "api", text: "API", href: to("/dashboard/api") },
  ];
  const back = typeof parent === "string" ? tabs.find(tab => tab.id === parent)! : parent;
  const logo = <Link href={to("/")} aria-label={site.brandName} prefetch={false}
    className="inline-flex size-11 shrink-0 items-center justify-center sm:[&>svg]:size-[34px]"><LogoMark /></Link>;
  const circle = <div aria-hidden="true" className={`ml-auto size-11 shrink-0 rounded-full bg-quiet ${root ? "" : "hidden sm:block"}`} />;
  return <header className="bg-white">
    <div className="flex min-h-[60px] items-center justify-between gap-2 px-4 sm:min-h-16 sm:justify-start sm:gap-3 sm:border-b sm:border-line sm:px-6 lg:gap-7 lg:px-8">
      {!root && (backLink ?? <Link href={back.href} data-testid="account-back" className="inline-flex min-h-11 min-w-0 items-center gap-1 pr-2 font-medium text-muted no-underline hover:text-ink sm:hidden">
        <Icon name="chevron-left" className="size-[22px]" /><span className="[overflow-wrap:anywhere]">{back.text}</span>
      </Link>)}
      {logo}
      <Suspense fallback={<div aria-hidden="true" className={`hidden sm:block ${tabHeight}`} />}>
        <AccountTabs tabs={tabs} active={active} label={t.account} />
      </Suspense>
      {loading ? circle : <Suspense fallback={circle}><AccountMenuData root={root} /></Suspense>}
    </div>
  </header>;
}

async function AccountTabs({ tabs, active, label }: { tabs: TabLink[]; active?: Tab; label: string }) {
  const user = await getCurrentUser();
  const account = user ? await getAccountContext(user.id, user.email) : null;
  const requests=account?await requestNav(account).catch(()=>({visible:false,newCount:0})):null;
  const locale=await getLocale(),r=await getMessages(requestCopy);
  const visible = tabs.filter(({ id }) =>
    (id!=="requests"||requests?.visible)&&
    (id!=="connections"||!!account&&connectionNav(account))&&
    (id !== "domains" || customDomainsEnabled()) &&
    (id !== "api" || (account && hasPermission(account, "api.manage"))));
  return <nav aria-label={label} data-testid="account-nav" className="hidden min-w-0 flex-wrap items-center sm:flex">
    {visible.map(tab => <Link key={tab.id} href={tab.href} data-testid={`account-tab-${tab.id}`}
      aria-current={tab.id === active ? "page" : undefined}
      className={`inline-flex min-h-16 items-center px-2 text-center text-[15px] leading-tight no-underline lg:px-3.5 ${tab.id === active ? "font-semibold text-ink shadow-[inset_0_-2px_0_var(--color-ink)]" : "font-medium text-muted hover:text-ink"}`}>
      {tab.text}{tab.id==="requests"&&!!requests?.newCount&&<span className="ml-1 text-xs text-alert">{plural(locale,requests.newCount,r.newCount)}</span>}
    </Link>)}
  </nav>;
}
