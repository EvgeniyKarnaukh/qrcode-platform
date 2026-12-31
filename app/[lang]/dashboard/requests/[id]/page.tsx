import {Suspense} from "react";
import {notFound} from "next/navigation";
import {AccountHeader} from "@/app/_components/account/account-header";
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
export function generateMetadata(){return seoMetadata("/dashboard/requests/[id]");}
export default function Page({params}:PageProps<"/[lang]/dashboard/requests/[id]">){return <Suspense fallback={<AccountHeader active="requests" loading/>}><Content params={params}/></Suspense>;}
async function Content({params}:{params:Promise<{lang:string;id:string}>}){
 const [{id},account,t,locale,to]=await Promise.all([params,requestsAccount(),getMessages(copy),getLocale(),getHref()]);
 const list=to("/dashboard/requests");
 if(!isLabelId(id))notFound();
 const r=await readRequest(account,id);if(!r)notFound();
 if(r.status==="new")await changeRequest(account,id,"open",true);
 const deliveries=await requestDeliveries(account,id),c=await getMessages(connectionCopy);
 const reply=r.contact_kind==="email"?"mailto:"+encodeURIComponent(r.contact)+"?subject="+encodeURIComponent(subject(t.email.subject,r.page_name)):"tel:"+r.contact.replace(/[^+\d]/g,"");
 return <><AccountHeader active="requests" parent="requests"/><main className="mx-auto grid max-w-[1100px] gap-8 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><div className="hidden lg:block"><RequestsList account={account} selected={id}/></div><article data-testid="request-detail" className="min-w-0 space-y-4 [overflow-wrap:anywhere]"><h1 className={accountHeading}>{r.name}</h1><p className="text-muted">{format(t.fromCode,{code:r.code_name})} · {formatDate(locale,r.created_at)}</p><p>{r.page_name}</p>{r.maybe_spam&&<p className="rounded-lg bg-quiet p-3">{t.spam}</p>}<dl className="space-y-3"><div><dt className="text-sm text-muted">{t.column.contact}</dt><dd>{r.contact}</dd></div>{r.message&&<div><dt className="text-sm text-muted">{t.column.message}</dt><dd className="whitespace-pre-wrap">{r.message}</dd></div>}{r.preferred_date&&<div><dt className="text-sm text-muted">{t.column.date}</dt><dd>{formatDate(locale,r.preferred_date)}</dd></div>}</dl><a className={accountPrimary} data-testid="request-reply" href={reply}>{r.contact_kind==="email"?t.reply:t.call}</a><form action={updateRequest.bind(null,id,r.status==="done"?"open":"done",list)}><button className={accountQuiet} data-testid="request-done">{r.status==="done"?t.markOpen:t.markDone}</button></form>{deliveries.map(d=>{
 const service=d.connections.service,name=isCrmService(service)?crmNames[service]:c.hook.title;
 const reason=service!=="webhook"&&d.error?format(d.error==="authorization"?c.reason.signInAgain:d.error==="rejected"?c.reason.rejected:c.reason.noAnswer,{service:name}):null;
 return <div key={d.connection_id} data-testid={"delivery-"+service} className="border-t border-line pt-3"><div className="flex justify-between gap-2"><span>{name}</span><span>{d.status==="sent"?(service==="salesforce"?c.direct.handedOver:t.sent):d.status==="failed"||d.error==="authorization"?t.failed:t.waiting}</span></div>{reason&&<p className="text-sm text-muted">{reason}</p>}</div>;
 })}{connectionsEnabled()&&(r.maybe_spam||deliveries.some(d=>d.status==="failed"))&&<form action={resendRequest.bind(null,id)}><button data-testid="request-resend" className={accountQuiet}>{t.sendAgain}</button></form>}<DeleteRequest id={id} list={list} t={t.delete}/></article></main></>;
}
