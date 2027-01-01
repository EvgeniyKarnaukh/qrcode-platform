"use client";
import {useEffect,useState,useTransition,type ReactNode} from "react";
import type {BookingMessages} from "@/messages/booking";
import {ART,COLORS,DAYS,type PageContent,type Hours,type Span,type Day,type PageIssues,type FormSettings,type BookingSettings,parseBooking,emailAddress} from "@/modules/pages";
import {pageImageDimensions,pageImageLimit,stripCanvasImageMetadata,inspectPageImage} from "@/modules/files";
import {format,formatParts,plural,type Locale} from "@/modules/i18n";
import type {ConnectionsMessages} from "@/messages/connections";
import type {PageEditorMessages} from "@/messages/page-editor";
import type {PageMessages} from "@/messages/page";
import {ArtPicker,PagePreview,PageIcon} from "@/app/_components/account/page-preview";
import {Sheet} from "@/app/_components/account/sheet";
import {Icon} from "@/app/_components/icon";
import {accountField,accountHeading,accountPair,accountPrimary,accountQuiet,accountSheetHeading} from "@/app/_components/chrome-classes";
import {savePage} from "../page-actions";
type Row="look"|"text"|"button"|"contact"|"hours"|"note"|"form"|"book";
const baseRows:Row[]=["look","text","button","contact","hours","note"];
const defaults=()=>Object.fromEntries(DAYS.map(d=>[d,[]])) as unknown as Hours["days"];
const span={from:"09:00",to:"17:00"};
const fieldRow="flex min-w-0 flex-col gap-1 font-medium";
function Field({label,value,onChange,max,type="text",multiline=false,id}:{label:string;value:string;onChange:(s:string)=>void;max?:number;type?:string;multiline?:boolean;id:string}){
  return <label className={fieldRow}>{label}{multiline?<textarea data-testid={id} className={`${accountField} h-auto min-h-24 py-3`} value={value} onChange={e=>onChange(e.target.value)} maxLength={max}/>:<input data-testid={id} className={accountField} value={value} type={type} onChange={e=>onChange(e.target.value)} maxLength={max}/>}</label>;
}
function Toggle({value,onChange,label,id}:{value:boolean;onChange:()=>void;label:string;id:string}){
  return <button type="button" role="switch" aria-label={label} aria-checked={value} data-testid={id} onClick={onChange} className="flex min-h-11 min-w-11 items-center justify-center">
    <span aria-hidden="true" className={`flex h-7 w-12 items-center rounded-full p-1 ${value?"justify-end bg-evergreen":"justify-start bg-muted"}`}><span className="size-5 rounded-full bg-white"/></span>
  </button>;
}
async function convertPicture(file:File,kind:"cover"|"logo"){
  if(file.size>12_000_000)throw new Error("photoSize");
  if(!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type))throw new Error("photoType");
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    const [w,h]=pageImageDimensions(kind);
    const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("photoType");
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
    const sw=w/scale,sh=h/scale;
    ctx.fillStyle="#ffffff";ctx.fillRect(0,0,w,h);
    ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,0,0,w,h);
    for(let q=.9;q>=.09;q-=.1){
      let blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",q));
      if(blob?.type!=="image/webp")blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",q));
      if(!blob)continue;
      const clean=stripCanvasImageMetadata(new Uint8Array(await blob.arrayBuffer()));
      if(clean.length>pageImageLimit(kind))continue;
      const type=inspectPageImage(clean,kind);
      if(type)return new Blob([clean],{type});
    }
    throw new Error("photoSize");
  }finally{URL.revokeObjectURL(url);}
}
export function PageEditor({id,slug,initial,locale,origin,link,t,m,unsafe,back,backText,branded,forms,initialForm,pricing,bookingEnabled,initialBooking,conn,calendarReady,bookCopy}:{id:string;slug:string;initial:{content:PageContent;version:string|null};locale:Locale;origin:string;link:string;t:PageEditorMessages;m:PageMessages;unsafe:string;back:string;backText:string;branded:boolean;forms:boolean;initialForm:{settings:FormSettings;confirmed:boolean}|null;pricing:string;bookingEnabled:boolean;initialBooking:BookingSettings|null;conn:ConnectionsMessages;calendarReady:boolean;bookCopy:BookingMessages}){
  const [form,setForm]=useState(initialForm?.settings);
  const [savedForm,setSavedForm]=useState(JSON.stringify(initialForm?.settings));
  const [pendingEmail,setPendingEmail]=useState("");
  const [book,setBook]=useState<BookingSettings|undefined>(bookingEnabled?(initialBooking??{enabled:false,label:conn.book.label,url:""}):undefined);
  const [savedBook,setSavedBook]=useState(JSON.stringify(book));
  const rows:Row[]=forms?[...baseRows.slice(0,4),"form",...baseRows.slice(4)]:baseRows.slice();
  if(bookingEnabled)rows.splice(rows.indexOf("hours"),0,"book");
  const [content,setContent]=useState(initial.content);
  const [saved,setSaved]=useState(JSON.stringify(initial.content));
  const [version,setVersion]=useState(initial.version);
  const [sheet,setSheet]=useState<Row|"preview"|null>(null);
  const [error,setError]=useState("");
  const [status,setStatus]=useState("");
  const [busy,start]=useTransition();
  const [uploading,setUploading]=useState(false);
  const [leave,setLeave]=useState<string|null>(null);
  const dirty=JSON.stringify(content)!==saved||JSON.stringify(form)!==savedForm||JSON.stringify(book)!==savedBook;
  const update=(patch:Partial<PageContent>)=>{setContent(c=>({...c,...patch}));setStatus("");};
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};
    const click=(e:MouseEvent)=>{
      const a=(e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement|null;
      if(!a||a.target==="_blank"||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();e.stopPropagation();setLeave(a.href);
    };
    window.addEventListener("beforeunload",warn);document.addEventListener("click",click,true);
    return()=>{window.removeEventListener("beforeunload",warn);document.removeEventListener("click",click,true);};
  },[dirty]);
  const showError=(issues?:PageIssues)=>{
    const field=Object.keys(issues??{})[0];
    const row:Row=field==="name"||field==="text"?"text":field==="button"?"button":field==="phone"||field==="email"||field==="address"?"contact":field==="hours"?"hours":field==="note"?"note":"look";
    setSheet(row);
    return field==="name"&&issues?.name==="required"?t.error.nameMissing:field==="phone"?t.error.phone:field==="email"?t.error.email:field==="hours"?t.error.hours:field==="button"&&!content.button?.label?t.error.labelMissing:t.error.failed;
  };
  const save=()=>{setError("");start(async()=>{
    if(form&&!emailAddress(form.sendTo.trim())){setSheet("form");setError(t.error.email);return;}
    if(book&&!parseBooking(book)){setSheet("book");setError(conn.error.address);return;}
    const result=await savePage(id,version,content,form,book);
    if("version" in result){setVersion(result.version);setSaved(JSON.stringify(content));setSavedForm(JSON.stringify(form));setSavedBook(JSON.stringify(book));if(result.confirmation&&form)setPendingEmail(form.sendTo);setStatus(t.saved);setSheet(null);}
    else if(result.error==="invalid")setError(showError(result.issues));
    else if(result.error==="unsafe"){setSheet(result.issues?.show?"book":"button");setError(unsafe);}
    else setError(t.error[result.error]);
  });};
  async function upload(file:File|undefined,kind:"cover"|"logo"){
    if(!file)return;
    setUploading(true);setError("");
    try{
      const blob=await convertPicture(file,kind);
      const response=await fetch(`/api/pages/files?kind=${kind}`,{method:"POST",body:blob});
      const result=await response.json() as {id?:string;error?:keyof PageEditorMessages["error"]};
      if(!result.id)throw new Error(result.error??"failed");
      if(kind==="cover")update({cover:{kind:"photo",file:result.id}});
      else update({logo:{kind:"file",file:result.id}});
    }catch(e){const key=e instanceof Error?e.message:"failed";setError(Object.hasOwn(t.error,key)?t.error[key as keyof typeof t.error]:t.error.photoType);}
    finally{setUploading(false);}
  }
  const hours=content.hours??{timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,days:defaults()};
  const changeHours=(day:Day,spans:Span[])=>update({hours:{...hours,days:{...hours.days,[day]:spans}}});
  const dayName=(i:number)=>new Intl.DateTimeFormat(locale,{weekday:"short",timeZone:"UTC"}).format(new Date(Date.UTC(2026,0,5+i)));
  const summary:Record<Row,string>={
    look:format(t.row.lookSummary,{drawing:content.cover.kind==="art"?t.drawing[content.cover.id]:t.look.own,color:t.color[content.color]}),
    text:content.name||t.row.empty,button:content.show.button===false?t.row.off:content.button?.label||t.row.empty,
    contact:content.show.contact?([content.phone,content.email,content.address].some(Boolean)?plural(locale,[content.phone,content.email,content.address].filter(Boolean).length,t.row.buttons):t.row.empty):t.row.off,
    hours:content.show.hours?DAYS.filter(d=>hours.days[d].length).map(d=>dayName(DAYS.indexOf(d))).join(", ")||t.row.empty:t.row.off,
    book:book?.enabled?book.label:t.row.off,note:content.note||t.row.empty,form:form?.enabled?plural(locale,2+Number(form.message)+Number(form.date),t.row.fields):t.row.off
  };
  const preview=<PagePreview content={content} t={t} m={m} locale={locale} origin={origin} slug={slug} branded={branded} booking={parseBooking(book)} form={form?.enabled?{message:form.message,date:form.date,stamp:""}:null}/>;
  const open=(row:Row|"preview")=>{setError("");setSheet(row);};
  const fields:Record<Row,ReactNode>={
    look:<><ArtPicker t={t} value={content.cover} onChange={id=>update({cover:{kind:"art",id},color:ART[id].color})}/>
      <label className={fieldRow}>{t.look.own}<input data-testid="page-photo" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" disabled={uploading} onChange={e=>void upload(e.target.files?.[0],"cover")}/><span className="text-sm text-muted">{t.look.ownHint}</span></label>
      <fieldset><legend className="mb-2 font-semibold">{t.look.color}</legend><div className="flex flex-wrap gap-2">{Object.entries(COLORS).map(([key,[color]])=><button type="button" data-testid={`page-color-${key}`} aria-pressed={content.color===key} aria-label={t.color[key as keyof typeof COLORS]} title={t.color[key as keyof typeof COLORS]} key={key} style={{background:color}} onClick={()=>update({color:key as keyof typeof COLORS})} className="size-11 rounded-full border-2 border-white aria-pressed:ring-2 aria-pressed:ring-ink"/>)}</div></fieldset>
      <label className={fieldRow}>{t.look.logoFile}<input type="file" data-testid="page-logo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" disabled={uploading} onChange={e=>void upload(e.target.files?.[0],"logo")}/></label>
      <button type="button" className={accountQuiet} onClick={()=>update({logo:{kind:"letter"}})}>{t.look.logoLetter}</button></>,
    text:<><Field id="page-edit-name" label={t.field.name} value={content.name} max={60} onChange={name=>update({name})}/><Field id="page-edit-text" label={t.field.text} value={content.text} max={200} multiline onChange={text=>update({text})}/><p className="text-sm text-muted">{t.field.textHint}</p></>,
    button:<><Field id="page-button-label" label={t.field.label} max={30} value={content.button?.label??""} onChange={label=>update({button:{label,url:content.button?.url??""}})}/><Field id="page-button-url" label={t.field.link} type="url" value={content.button?.url??""} onChange={url=>update({button:{label:content.button?.label??"",url}})}/><button type="button" className={accountQuiet} onClick={()=>update({button:null})}>{t.look.remove}</button></>,
    contact:<><Field id="page-phone" label={t.field.phone} value={content.phone} type="tel" max={60} onChange={phone=>update({phone})}/><Field id="page-email" label={t.field.email} value={content.email} type="email" max={254} onChange={email=>update({email})}/><Field id="page-address" label={t.field.address} value={content.address} max={200} onChange={address=>update({address})}/></>,
    hours:<><Field id="page-zone" label={format(t.hours.zone,{zone:hours.timeZone})} value={hours.timeZone} onChange={timeZone=>update({hours:{...hours,timeZone}})}/>
      {DAYS.map((day,i)=><fieldset key={day} className="min-w-0 border-t border-line pt-2"><legend className="sr-only">{dayName(i)}</legend><div className="flex items-center justify-between"><span>{dayName(i)}</span><Toggle label={dayName(i)} id={`page-hours-${day}`} value={!!hours.days[day].length} onChange={()=>changeHours(day,hours.days[day].length?[]:[span])}/></div>
        {hours.days[day].map((s,j)=><div key={j} className="grid grid-cols-2 gap-2">{(["from","to"] as const).map(f=><label key={f} className="min-w-0 text-sm">{t.hours[f]}<input data-testid={`page-hours-${day}-${j}-${f}`} className="block h-11 w-full min-w-0 rounded border border-line px-1" type="time" value={s[f]} onChange={e=>changeHours(day,hours.days[day].map((v,k)=>k===j?{...v,[f]:e.target.value}:v))}/></label>)}</div>)}
        {!!hours.days[day].length&&<div className="flex flex-wrap gap-2"><button type="button" className="min-h-11 text-sm text-evergreen-deep" onClick={()=>changeHours(day,hours.days[day].length===2?hours.days[day].slice(0,1):[...hours.days[day],{from:"18:00",to:"20:00"}])}>{hours.days[day].length===2?t.look.remove:t.hours.addBreak}</button><button type="button" className="min-h-11 text-sm text-evergreen-deep" onClick={()=>update({hours:{...hours,days:Object.fromEntries(DAYS.map(d=>[d,hours.days[day]])) as Hours["days"]}})}>{t.hours.copyToAll}</button></div>}</fieldset>)}</>,
    form:form?<><div className="flex items-center justify-between"><span>{t.row.form}</span><Toggle id="page-form-enabled" label={t.row.form} value={form.enabled} onChange={()=>setForm({...form,enabled:!form.enabled})}/></div><p>{t.form.name} · {t.form.always}</p><p>{t.form.contact} · {t.form.always}</p><div className="flex items-center justify-between"><span>{t.form.message}</span><Toggle id="page-form-message" label={t.form.message} value={form.message} onChange={()=>setForm({...form,message:!form.message})}/></div><div className="flex items-center justify-between"><span>{t.form.date}</span><Toggle id="page-form-date" label={t.form.date} value={form.date} onChange={()=>setForm({...form,date:!form.date})}/></div><Field id="page-form-email" label={t.form.sendTo} value={form.sendTo} type="email" max={254} onChange={sendTo=>setForm({...form,sendTo})}/>{pendingEmail&&<p>{format(t.form.confirm,{email:pendingEmail})}</p>}</>:<a href={pricing} className={accountQuiet}>{t.inPlans}</a>,
    book:book?<><Field id="page-book-label" label={t.field.label} max={30} value={book.label} onChange={label=>setBook({...book,label})}/>{(calendarReady||book.mode==="calendar")&&<div className="flex flex-wrap gap-2"><button type="button" className={accountQuiet} aria-pressed={book.mode==="calendar"} disabled={!calendarReady} data-testid="page-book-calendar" onClick={()=>setBook({...book,mode:"calendar",url:""})}>{bookCopy.owner.useCalendar}</button><button type="button" className={accountQuiet} aria-pressed={book.mode!=="calendar"} data-testid="page-book-link-mode" onClick={()=>setBook({...book,mode:"link"})}>{bookCopy.owner.useLink}</button></div>}{book.mode==="calendar"?(!calendarReady&&<p>{bookCopy.owner.broken}</p>):<><Field id="page-book-url" label={conn.book.link} type="url" value={book.url} onChange={url=>setBook({...book,url})}/><p className="text-sm text-muted">{conn.book.otherHint}</p></>}</>:null,
    note:<Field id="page-note" label={t.field.note} value={content.note} max={600} multiline onChange={note=>update({note})}/>
  };
  return <main className="mx-auto w-full max-w-[1000px] px-4 pb-28 pt-5 sm:px-8" data-testid="page-editor">
    <a href={back} className="mb-3 hidden min-h-11 items-center gap-1 text-muted sm:inline-flex"><Icon name="chevron-left"/>{backText}</a>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className={accountHeading}>{t.title}</h1><button type="button" onClick={save} disabled={busy||uploading} data-testid="page-save-desktop" className={`${accountPrimary} max-[859.98px]:hidden`}>{t.save}</button></div>
    <p className="mb-6 flex items-center gap-2 text-evergreen-deep [overflow-wrap:anywhere]"><Icon name="check"/><span>{formatParts(t.liveAt,{url:<a key="url" href={link} target="_blank" rel="noopener" className="underline">{link}</a>})}</span></p>
    <div className="grid gap-8 min-[860px]:grid-cols-[minmax(0,1fr)_340px]"><div inert={busy} className="divide-y divide-line border-y border-line">{rows.map(row=><div key={row} className="flex min-h-[76px] items-center gap-2"><button type="button" data-testid={`page-row-${row}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left" onClick={()=>open(row)}><PageIcon name={row==="form"?"contact":row==="book"?"hours":row}/><span className="min-w-0 flex-1"><strong className="block font-semibold">{t.row[row]}</strong><span className="block truncate text-sm text-muted">{summary[row]}</span></span><Icon name="chevron-right" className="text-muted"/></button>
      {row==="book"&&book&&<Toggle id="page-toggle-book" value={book.enabled} label={t.row.book} onChange={()=>setBook({...book,enabled:!book.enabled})}/>}{(["button","contact","hours"] as const).some(v=>v===row)&&<Toggle id={`page-toggle-${row}`} value={content.show[row as "button"|"contact"|"hours"]!==false} label={t.row[row]} onChange={()=>update({show:{...content.show,[row]:content.show[row as "button"|"contact"|"hours"]===false}})}/>}</div>)}</div><div className="hidden min-[860px]:block">{preview}</div></div>
    <p role="status" data-testid="page-save-status" className="mt-4 text-evergreen-deep">{status}</p>{pendingEmail&&<p className="text-muted">{format(t.form.confirm,{email:pendingEmail})}</p>}{error&&!sheet&&<p role="alert" data-testid="page-save-error" className="text-alert">{error}</p>}
    <div className="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-line bg-white px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] min-[860px]:hidden"><button type="button" data-testid="page-view" className={accountQuiet} onClick={()=>open("preview")}><PageIcon name="view"/>{t.view}</button><button type="button" data-testid="page-save-mobile" disabled={busy||uploading} className={`${accountPrimary} flex-1`} onClick={save}>{t.save}</button></div>
    {sheet&&<Sheet open fullScreen={sheet==="preview"} onClose={()=>setSheet(null)} busy={uploading} label={sheet==="preview"?t.view:t.row[sheet]} testId={`page-sheet-${sheet}`}><h2 className={accountSheetHeading}>{sheet==="preview"?t.view:t.row[sheet]}</h2>{sheet==="preview"?preview:fields[sheet]}{error&&<p role="alert" data-testid="page-field-error" className="text-alert">{error}</p>}<button type="button" data-testid="page-sheet-done" className={accountPrimary} disabled={uploading} onClick={()=>setSheet(null)}>{t.done}</button></Sheet>}
    {leave&&<Sheet open label={t.leave.title} onClose={()=>setLeave(null)} testId="page-leave"><h2 className={accountSheetHeading}>{t.leave.title}</h2><div className={accountPair}><button type="button" className={accountPrimary} onClick={()=>setLeave(null)}>{t.leave.stay}</button><button type="button" className={accountQuiet} onClick={()=>{setSaved(JSON.stringify(content));setSavedForm(JSON.stringify(form));setSavedBook(JSON.stringify(book));setTimeout(()=>location.assign(leave),0);}}>{t.leave.go}</button></div></Sheet>}
  </main>;
}
