import Link from "next/link";
import {Suspense} from "react";
import {notFound} from "next/navigation";
import {AccountHeader} from "@/app/_components/account/account-header";
import {AccountPage} from "@/app/_components/account/account-page";
import {Icon} from "@/app/_components/icon";
import {getOrganizedCode} from "@/modules/codes/server";
import {seoMetadata} from "@/app/_lib/seo";
import {accountHeading,accountPrimary,accountQuiet} from "@/app/_components/chrome-classes";
import {getMessages,getLocale,getHref} from "@/modules/i18n/server";
import {format,formatDate} from "@/modules/i18n";
import {isLabelId} from "@/modules/codes";
import {readRequest,changeRequest} from "@/modules/pages/server";
import {requestSubject as subject} from "@/modules/pages";
import copy from "@/messages/requests";
import {RequestsList} from "../list";
import {requestsAccount} from "../data";
import {requestDeliveries,connectionsEnabled} from "@/modules/connections/server";
import {crmNames,isCrmService} from "@/modules/connections";
import connectionCopy from "@/messages/connections";
import {updateRequest,resendRequest} from "../actions";
import {DeleteRequest} from "./delete";
const row="flex border-b border-line",rowLink="flex min-h-[60px] min-w-0 items-center gap-3 py-2 font-medium text-ink no-underline";
export function generateMetadata(){return seoMetadata("/dashboard/requests/[id]");}
export default function Page({params}:PageProps<"/[lang]/dashboard/requests/[id]">){return <AccountPage bottom><Suspense fallback={<AccountHeader active="requests" loading/>}><Content params={params}/></Suspense></AccountPage>;}
async function Content({params}:{params:Promise<{lang:string;id:string}>}){
 const [{id},account,t,locale,to]=await Promise.all([params,requestsAccount(),getMessages(copy),getLocale(),getHref()]);
 const list=to("/dashboard/requests");
 if(!isLabelId(id))notFound();
 const r=await readRequest(account,id);if(!r)notFound();
 if(r.status==="new")await changeRequest(account,id,"open",true);
 const [deliveries,c,code]=await Promise.all([requestDeliveries(account,id),getMessages(connectionCopy),r.code_id?getOrganizedCode(account.accountId,r.code_id):null]);
 const email=r.contact_kind==="email",done=r.status==="done";
 const reply=email?"mailto:"+encodeURIComponent(r.contact)+"?subject="+encodeURIComponent(subject(t.email.subject,r.page_name)):"tel:"+r.contact.replace(/[^+\d]/g,"");
 const from=format(t.fromCode,{code:r.code_name});
 return <><AccountHeader active="requests" parent="requests"/><main className="mx-auto grid w-full max-w-[1100px] flex-1 gap-8 px-5 pt-5 pb-8 sm:flex-none sm:px-8 sm:pt-14 sm:pb-16 lg:grid-cols-2 lg:gap-12">
 <div className="hidden min-w-0 lg:block"><RequestsList account={account} selected={id}/></div>
 <article data-testid="request-detail" className="flex min-w-0 flex-col [overflow-wrap:anywhere]">
 <h1 className={accountHeading}>{r.name}</h1>
 <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-muted"><span>{formatDate(locale,r.created_at)}</span>{done&&<span data-testid="request-status" className="inline-flex items-center gap-1 font-medium text-evergreen-deep"><Icon name="check"/>{t.filter.done}</span>}</p>
 {r.maybe_spam&&<p className="mt-4 rounded-control bg-quiet p-4">{t.spam}</p>}
 <dl className="mt-5 flex flex-col">
 {r.message&&<div className="mb-5 rounded-control bg-quiet p-4"><dt className="sr-only">{t.column.message}</dt><dd className="whitespace-pre-wrap">{r.message}</dd></div>}
 <div className={row+" border-t"}><dt className="sr-only">{t.column.contact}</dt><dd className="min-w-0 flex-1"><a href={reply} className={rowLink}><Icon name={email?"mail":"phone"} className="text-evergreen"/><span className="min-w-0 flex-1">{r.contact}</span><Icon name="chevron-right" className="text-muted"/></a></dd></div>
 {r.preferred_date&&<div className={row}><dt className="sr-only">{t.column.date}</dt><dd className={rowLink}><Icon name="calendar" className="text-evergreen"/><span className="min-w-0 flex-1">{formatDate(locale,r.preferred_date)}<span aria-hidden="true" className="block text-[15px] font-normal text-muted">{t.column.date}</span></span></dd></div>}
 <div className={row}><dt className="sr-only">{t.column.code}</dt><dd className="min-w-0 flex-1">{code?<Link prefetch={false} href={to("/dashboard/codes/"+code.id)} className={rowLink}><Icon name="link" className="text-evergreen"/><span className="min-w-0 flex-1">{from}</span><Icon name="chevron-right" className="text-muted"/></Link>:<span className={rowLink}><Icon name="link" className="text-evergreen"/><span className="min-w-0 flex-1">{from}</span></span>}</dd></div>
 {r.page_name!==r.code_name&&<div className={row}><dt className="sr-only">{t.column.page}</dt><dd className={rowLink}><Icon name="receipt" className="text-evergreen"/><span className="min-w-0 flex-1">{r.page_name}<span aria-hidden="true" className="block text-[15px] font-normal text-muted">{t.column.page}</span></span></dd></div>}
 </dl>
 {deliveries.map(d=>{
 const service=d.connections.service,name=isCrmService(service)?crmNames[service]:c.hook.title;
 const reason=service!=="webhook"&&d.error?format(d.error==="authorization"?c.reason.signInAgain:d.error==="rejected"?c.reason.rejected:c.reason.noAnswer,{service:name}):null;
 return <div key={d.connection_id} data-testid={"delivery-"+service} className="border-b border-line py-3"><div className="flex justify-between gap-2"><span>{name}</span><span>{d.status==="sent"?(service==="salesforce"?c.direct.handedOver:t.sent):d.status==="failed"||d.error==="authorization"?t.failed:t.waiting}</span></div>{reason&&<p className="text-sm text-muted">{reason}</p>}</div>;
 })}{connectionsEnabled()&&(r.maybe_spam||deliveries.some(d=>d.status==="failed"))&&<form action={resendRequest.bind(null,id)}><button data-testid="request-resend" className={accountQuiet+" mt-4"}>{t.sendAgain}</button></form>}
 <div className="mt-auto pt-8">
 <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
 <a className={accountPrimary+" col-span-2"} data-testid="request-reply" href={reply}><Icon name={email?"mail":"phone"}/>{email?t.reply:t.call}</a>
 <form className="grid min-w-0" action={updateRequest.bind(null,id,done?"open":"done",list)}><button aria-describedby="request-done-hint" className={accountQuiet+" max-sm:px-3"} data-testid="request-done">{!done&&<Icon name="check"/>}{done?t.markOpen:t.markDone}</button></form>
 <DeleteRequest id={id} list={list} t={t.delete}/>
 </div>
 <p id="request-done-hint" className="mt-3 text-[15px] text-muted">{done?t.openHint:t.doneHint}</p>
 </div></article></main></>;
}
