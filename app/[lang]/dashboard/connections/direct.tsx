"use client";
import {useState,useTransition} from "react";
import {Sheet} from "@/app/_components/account/sheet";
import {Icon} from "@/app/_components/icon";
import {accountDanger,accountField,accountPair,accountPrimary,accountQuiet,accountSheetHeading} from "@/app/_components/chrome-classes";
import {format,formatDate,type Locale} from "@/modules/i18n";
import type {ConnectionsMessages} from "@/messages/connections";
import {crmNames,crmTestName,type CrmService,type ConnectionSummary} from "@/modules/connections";
import {connectSalesforceAction,disconnect,sendTest} from "./actions";
const colors:Record<CrmService,string>={hubspot:"#c4492a",pipedrive:"#1f7a4a",zoho:"#b3372f",salesforce:"#1477a8"};
type Props={services:CrmService[];rows:ConnectionSummary[];t:ConnectionsMessages;close:string;locale:Locale;labels:{name:string;contact:string;message:string};initial?:{service:CrmService;result:string}};
export function DirectConnections({services,rows,t,close,locale,labels,initial}:Props){
 const [service,setService]=useState<CrmService|null>(initial?.result==="connected"?initial.service:null);
 const [notice,setNotice]=useState(initial&&initial.result!=="connected"?format(initial.result==="expired"?t.reason.expired:t.reason.denied,{service:crmNames[initial.service]}):"");
 const [org,setOrg]=useState("");
 const [confirm,setConfirm]=useState(false);
 const [busy,start]=useTransition();
 const [feedback,setFeedback]=useState("");
 const [failed,setFailed]=useState(false);
 const [tested,setTested]=useState<ConnectionSummary|null>(null);
 const current=service?(tested?.service===service?tested:rows.find(r=>r.service===service)):undefined;
 const name=service?crmNames[service]:"";
 const sales=service==="salesforce";
 const clear=()=>{setService(null);setConfirm(false);setFeedback("");setOrg("");setTested(null);};
 const open=(s:CrmService)=>{clear();setNotice("");setService(s);};
 const error=(message:string)=>{setFailed(true);setFeedback(message);};
 return <>
 {notice&&<p role="alert" data-testid="crm-callback-feedback" className="text-alert">{notice}</p>}
 {services.map(s=>{const row=rows.find(r=>r.service===s);return <button data-testid={"crm-row-"+s} key={s} onClick={()=>open(s)} type="button" className="flex min-h-[76px] w-full min-w-0 items-center gap-3 border-b border-line py-3 text-left">
 <span aria-hidden style={{background:colors[s]}} className="grid size-[42px] shrink-0 place-items-center rounded-xl text-lg font-semibold text-white">{crmNames[s][0]}</span>
 <span className="flex min-w-0 flex-1 items-center gap-3 max-[359px]:flex-col max-[359px]:items-start max-[359px]:gap-1"><span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><strong className="block font-semibold">{crmNames[s]}</strong><span className="block text-sm text-muted">{row?format(t.direct.auto,{service:crmNames[s]}):format(t.direct.connect,{service:crmNames[s]})}</span></span>
 {row&&<span className="flex min-w-0 max-w-[40%] items-center gap-1 text-sm text-evergreen-deep [overflow-wrap:anywhere] max-[359px]:max-w-full">{row.status==="on"&&<Icon name="check"/>}<span className="min-w-0">{t[row.status]}</span></span>}</span><Icon name="chevron-right" className="text-muted"/></button>;})}
 {service&&<Sheet open onClose={clear} busy={busy} label={name} testId="crm-sheet">
 <h2 className={accountSheetHeading}>{confirm?format(t.disconnect.title,{service:name}):current?name:format(t.direct.connect,{service:name})}</h2>
 {feedback&&<p role={failed?"alert":"status"} data-testid="crm-feedback" className={failed?"text-alert":"text-evergreen-deep"}>{feedback}</p>}
 {confirm&&current?<><p>{t.disconnect.text}</p><div className={accountPair}><button data-testid="crm-confirm-disconnect" disabled={busy} className={accountDanger} onClick={()=>start(async()=>{if(await disconnect(current.id))clear();else error(format(t.reason.noAnswer,{service:name}));})}>{t.disconnect.button}</button><button className={accountQuiet} disabled={busy} onClick={()=>setConfirm(false)}>{close}</button></div></>:current?<>
 <p className="flex items-center gap-2 text-evergreen-deep">{current.status==="on"&&<Icon name="check"/>}{current.status==="on"?t.direct.connected:t[current.status]}</p>
 <p className="text-muted">{format(t.direct.auto,{service:name})}</p>
 <dl className="divide-y divide-line border-y border-line">{[[labels.name,t.direct.toName],[labels.contact,labels.contact],[labels.message,t.direct.toNote],[t.direct.pageName,t.direct.toSource]].map(([from,to])=><div key={from} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 py-3"><dt>{from}</dt><Icon name="chevron-right" className="text-muted"/><dd>{to}</dd></div>)}</dl>
 {sales&&<p className="text-sm text-muted">{t.salesforce.repeats} {t.salesforce.note}</p>}
 {current.last_ok_at&&<p className="text-muted">{format(t.last,{time:formatDate(locale,current.last_ok_at)})}{sales?" · "+t.direct.handedOver:""}</p>}
 {current.status==="broken"&&!sales&&<a data-testid="crm-reconnect" className={accountPrimary} href={"/api/connections/"+service+"/start"}>{format(t.direct.continue,{service:name})}</a>}
 <button data-testid="crm-test" disabled={busy} className={accountPrimary} onClick={()=>start(async()=>{setFeedback("");const result=await sendTest(current.id);if(result.row)setTested(result.row);if(result.ok){setFailed(false);setFeedback(format(sales?t.salesforce.testSent:t.direct.testMade,{name:crmTestName,service:name}));}else error(format(result.row?.status==="broken"?t.reason.signInAgain:t.reason.rejected,{service:name}));})}>{t.test.button}</button>
 <div className={accountPair}><button data-testid="crm-disconnect" className={accountQuiet} disabled={busy} onClick={()=>{setFeedback("");setConfirm(true);}}>{t.disconnect.button}</button><button className={accountQuiet} disabled={busy} onClick={clear}>{close}</button></div>
 </>:<>
 <ul className="space-y-4">{[[t.direct.ask1,sales?t.salesforce.note:t.direct.ask1Hint],[t.direct.ask2,sales?t.salesforce.repeats:t.direct.ask2Hint],[t.direct.ask3,format(t.direct.ask3Hint,{service:name})]].map(([title,hint])=><li key={title} className="flex gap-3"><Icon name="check" className="shrink-0 text-evergreen-deep"/><span><strong className="block">{title}</strong><span className="text-sm text-muted">{hint}</span></span></li>)}</ul>
 {sales?<><ol className="list-decimal space-y-2 pl-5 text-sm"><li>{t.salesforce.step1}</li><li>{t.salesforce.step2}</li></ol><label className="flex flex-col gap-1">{t.salesforce.id}<input data-testid="crm-salesforce-id" className={accountField} value={org} maxLength={18} onChange={event=>setOrg(event.target.value)} autoComplete="off"/></label><button data-testid="crm-save" disabled={busy} className={accountPrimary} onClick={()=>start(async()=>{if(await connectSalesforceAction(org.trim())){setFeedback("");setOrg("");}else error(format(t.reason.rejected,{service:name}));})}>{t.save}</button></>:<><p className="text-muted">{format(t.direct.willAsk,{service:name})}</p><a data-testid="crm-continue" className={accountPrimary} href={"/api/connections/"+service+"/start"}>{format(t.direct.continue,{service:name})}</a></>}
 </>}
 {!current&&<button className={accountQuiet} disabled={busy} onClick={clear}>{t.direct.notNow}</button>}
 </Sheet>}
 </>;
}
