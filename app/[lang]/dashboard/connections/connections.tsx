"use client";
import {useEffect,useRef,useState,useTransition,type ReactNode} from "react";
import {Sheet} from "@/app/_components/account/sheet";
import {Icon} from "@/app/_components/icon";
import {accountDanger,accountField,accountPair,accountPrimary,accountQuiet,accountSheetHeading} from "@/app/_components/chrome-classes";
import {format,formatDate,type Locale} from "@/modules/i18n";
import type {ConnectionsMessages} from "@/messages/connections";
import {DirectConnections} from "./direct";
import type {CrmService,ConnectionSummary} from "@/modules/connections";
import {connect,disconnect,showSecret,sendTest,changeAddress} from "./actions";
export function Connections({rows,t,close,locale,services,labels,initial,calendarRows}:{rows:ConnectionSummary[];t:ConnectionsMessages;close:string;locale:Locale;services:CrmService[];labels:{name:string;contact:string;message:string};initial?:{service:CrmService;result:string};calendarRows?:ReactNode}){
 const webhookRows=rows.filter(r=>r.service==="webhook");
 const [sheet,setSheet]=useState<"booking"|"new"|string|null>(null);
 const [url,setUrl]=useState("");
 const [secret,setSecret]=useState("");
 const [message,setMessage]=useState("");
 const [failed,setFailed]=useState(false);
 const feedbackRef=useRef<HTMLParagraphElement>(null);
 useEffect(()=>{if(message)feedbackRef.current?.scrollIntoView({block:"nearest"});},[message]);
 const [confirm,setConfirm]=useState(false);
 const [busy,start]=useTransition();
 const [testedRows,setTestedRows]=useState<Record<string,ConnectionSummary>>({});
 const visibleRows=webhookRows.map(r=>testedRows[r.id]??r);
 const forgetTest=(id:string)=>setTestedRows(previous=>{const next={...previous};delete next[id];return next;});
 const current=visibleRows.find(r=>r.id===sheet);
 const open=(id:string)=>{setSheet(id);setSecret("");setUrl("");setMessage("");setFailed(false);setConfirm(false);};
 const done=()=>{setSheet(null);setSecret("");setUrl("");setConfirm(false);};
 const feedback=(ok:boolean)=>{setFailed(!ok);setMessage(ok?t.test.ok:t.test.failed);};
 const resultMessage=message&&<p ref={feedbackRef} data-testid="connection-feedback" role={failed?"alert":"status"} className={failed?"text-alert":"text-evergreen-deep"}>{message}</p>;
 const row=(id:string,title:string,hint:string,letter:string,color:string,status?:ConnectionSummary["status"])=><button type="button" key={id} data-testid={"connection-row-"+id} onClick={()=>open(id)} className="flex min-h-[76px] w-full min-w-0 items-center gap-3 border-b border-line py-3 text-left">
 <span aria-hidden="true" style={{backgroundColor:color}} className="grid size-[42px] shrink-0 place-items-center rounded-xl text-lg font-semibold text-white">{letter}</span>
 <span className="flex min-w-0 flex-1 items-center gap-3 max-[359px]:flex-col max-[359px]:items-start max-[359px]:gap-1"><span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><strong className="block font-semibold">{title}</strong><span className="block text-sm text-muted">{hint}</span></span>
 {status&&<span className="flex min-w-0 max-w-[40%] items-center gap-1 text-sm text-evergreen-deep [overflow-wrap:anywhere] max-[359px]:max-w-full">{status==="on"&&<Icon name="check"/>}<span className="min-w-0">{t[status]}</span></span>}</span><Icon name="chevron-right" className="text-muted"/></button>;
 return <><section className="space-y-2"><h2 className="font-semibold">{t.calendar}</h2>{calendarRows}{row("booking",t.book.other,t.book.otherHint,"↗","#51666f")}</section>
 <section className="space-y-2"><h2 className="font-semibold">{t.crm}</h2><DirectConnections services={services} rows={rows} t={t} close={close} locale={locale} labels={labels} initial={initial}/>{visibleRows.map((r,i)=>row(r.id,t.hook.title+" "+(i+1),t.hook.hint,"+","#51666f",r.status))}{webhookRows.length<3&&row("new",t.hook.title,t.hook.hint,"+","#51666f")}</section>
 {sheet&&<Sheet open onClose={done} busy={busy} label={sheet==="booking"?t.book.other:t.hook.title} testId="connection-sheet">
 <h2 className={accountSheetHeading}>{sheet==="booking"?t.book.other:confirm?format(t.disconnect.title,{service:t.hook.title}):t.hook.title}</h2>
 {sheet==="booking"?<p>{t.book.where}</p>:confirm&&current?<><p>{t.disconnect.text}</p>{resultMessage}<div className={accountPair}><button data-testid="connection-confirm-disconnect" disabled={busy} className={accountDanger} onClick={()=>start(async()=>{if(await disconnect(current.id)){forgetTest(current.id);done();}else feedback(false);})}>{t.disconnect.button}</button><button className={accountQuiet} disabled={busy} onClick={()=>setConfirm(false)}>{close}</button></div></>:<>
 {<label className="flex flex-col gap-1">{t.hook.address}<input data-testid="connection-address" className={accountField} type="url" value={url} onChange={e=>setUrl(e.target.value)} maxLength={2048}/></label>}
 {resultMessage}
 {current&&<>{url&&<button data-testid="connection-change-address" className={accountQuiet} disabled={busy} onClick={()=>start(async()=>{if(await changeAddress(current.id,url)){forgetTest(current.id);setUrl("");setMessage("");}else {setFailed(true);setMessage(t.error.blocked);}})}>{t.save}</button>}<button data-testid="connection-test" className={accountPrimary} disabled={busy} onClick={()=>start(async()=>{setMessage("");const result=await sendTest(current.id);const row=result.row;if(row)setTestedRows(previous=>({...previous,[current.id]:row}));feedback(result.ok);})}>{t.test.button}</button>
 <div className="space-y-2"><h3 className="font-semibold">{t.secret.title}</h3><p className="text-sm text-muted">{t.secret.text}</p><button data-testid="connection-show-secret" className={accountQuiet} disabled={busy} onClick={()=>start(async()=>{const s=await showSecret(current.id);if(s)setSecret(s);else feedback(false);})}>{t.secret.show}</button>{secret&&<p data-testid="connection-secret" className="select-all break-all font-mono">{secret}</p>}</div>
 {current.last_ok_at&&<p className="text-muted">{format(t.last,{time:formatDate(locale,current.last_ok_at)})}</p>}</>}
 <ol className="list-decimal space-y-2 pl-5 text-sm"><li>{t.hook.zapier1}</li><li>{t.hook.make1}</li><li>{t.hook.step2}</li><li>{t.hook.step3}</li></ol><p className="text-sm text-muted">{t.hook.cost}</p>
 <div className={accountPair}>{!current?<button data-testid="connection-save" disabled={busy} className={accountPrimary} onClick={()=>start(async()=>{const id=await connect(url);if(id)open(id);else {setFailed(true);setMessage(t.error.blocked);}})}>{t.save}</button>:<button data-testid="connection-disconnect" className={accountQuiet} onClick={()=>{setMessage("");setConfirm(true);}}>{t.disconnect.button}</button>}<button className={accountQuiet} disabled={busy} onClick={done}>{close}</button></div>
 </>}
 {sheet==="booking"&&<button className={accountQuiet} onClick={done}>{close}</button>}
 </Sheet>}
 </>;
}
