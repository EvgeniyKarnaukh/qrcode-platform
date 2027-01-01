import Link from "next/link";
import {getHref,getLocale,getMessages} from "@/modules/i18n/server";
import {format,plural} from "@/modules/i18n";
import {listRequests,requestNav,firstEditablePage,pageFormsEnabled} from "@/modules/pages/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {connectionNav} from "@/modules/connections/server";
import connectionCopy from "@/messages/connections";
import {Icon} from "@/app/_components/icon";
import {requestFilter} from "@/modules/pages";
import type {AccountContext} from "@/modules/workspaces/server";
import copy from "@/messages/requests";
import editorCopy from "@/messages/page-editor";
import {RequestTime} from "./time";
import {accountHeading,accountQuiet,accountPrimary} from "@/app/_components/chrome-classes";
export async function RequestsList({account,query={},selected}:{account:AccountContext;query?:{filter?:string|string[];page?:string|string[]};selected?:string}){
 const [to,locale,t,editor,nav,entitlements,connections]=await Promise.all([getHref(),getLocale(),getMessages(copy),getMessages(editorCopy),requestNav(account),getEntitlements(account.accountId),getMessages(connectionCopy)]);
 const filter=requestFilter(query.filter),page=Math.max(1,Math.min(100000,Number(query.page)||1)),offset=(Math.floor(page)-1)*50;
 const data=await listRequests(account,filter,offset);
 const url=(f:string,p=1)=>to("/dashboard/requests")+"?filter="+f+"&page="+p;
 return <section className="min-w-0" data-testid="requests-list"><div className="flex flex-wrap items-center justify-between gap-2"><h1 className={accountHeading}>{t.title}</h1>{nav.newCount>0&&<span className="text-alert">{plural(locale,nav.newCount,t.newCount)}</span>}</div>
 {connectionNav(account)&&<Link data-testid="dashboard-connections-link" className="mt-3 flex min-h-11 items-center gap-2 text-evergreen-deep sm:hidden" href={to("/dashboard/connections")}><Icon name="link"/>{connections.title}<Icon name="chevron-right"/></Link>}
 {(!pageFormsEnabled()||!can(entitlements,"page_form"))&&data.count>0&&<p className="my-3 rounded-lg bg-quiet p-3 text-sm">{t.planEnded}</p>}
 <nav aria-label={t.title} className="my-4 flex flex-wrap gap-2">{(["all","new","done"] as const).map(f=><Link key={f} href={url(f)} data-testid={"requests-filter-"+f} aria-current={filter===f?"page":undefined} className={filter===f?accountPrimary:accountQuiet}>{t.filter[f]}</Link>)}</nav>
 {data.rows.length===0?<div className="space-y-3"><p>{filter==="all"?t.empty:t.emptyFilter}</p>{filter==="all"&&<Link className={accountPrimary} href={to(await firstEditablePage(account).then(id=>id?"/dashboard/codes/"+id+"/page":"/dashboard"))}>{editor.title}</Link>}</div>:<ul className="divide-y divide-line border-y border-line">{data.rows.map(r=><li key={r.id}><Link prefetch={false} data-testid={"request-"+r.id} href={to("/dashboard/requests/"+r.id)} aria-current={selected===r.id?"page":undefined} className={`flex min-w-0 items-center gap-3 p-3 no-underline ${selected===r.id?"bg-quiet":""}`}><span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full font-semibold ${selected===r.id?"bg-white":"bg-quiet"}`}>{Array.from(r.name)[0]?.toLocaleUpperCase(locale)}</span><span className="min-w-0 flex-1"><strong className="block truncate">{r.name}</strong><span className="block truncate text-sm text-muted">{r.message||r.contact}</span><span className="block truncate text-xs text-muted">{format(t.fromCode,{code:r.code_name})}</span></span><span className="shrink-0 text-right text-xs text-muted"><RequestTime value={r.created_at} locale={locale} yesterday={t.yesterday}/>{r.status==="done"&&<Icon name="check" className="ml-auto mt-1 text-evergreen-deep"/>}{r.status==="done"&&<span className="sr-only">{t.filter.done}</span>}{r.status==="new"&&<span className="ml-1 inline-block size-2 rounded-full bg-alert"><span className="sr-only">{t.new}</span></span>}</span></Link></li>)}</ul>}
 <div className="mt-4 flex flex-wrap items-center justify-between gap-2">{data.count>0&&<a data-testid="requests-download" className={accountQuiet} href={to("/dashboard/requests/export")+"?filter="+filter}>{t.download}</a>}<div className="flex gap-2">{page>1&&<Link className={accountQuiet} href={url(filter,page-1)} aria-label={t.filter[filter]+" "+(page-1)}>← {page-1}</Link>}{offset+50<data.count&&<Link className={accountQuiet} href={url(filter,page+1)} aria-label={t.filter[filter]+" "+(page+1)}>{page+1} →</Link>}</div></div></section>;
}
