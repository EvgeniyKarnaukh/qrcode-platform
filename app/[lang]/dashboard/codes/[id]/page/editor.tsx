"use client";
import {useEffect,useRef,useState,useTransition,type ReactNode} from "react";
import type {BookingMessages} from "@/messages/booking";
import {ART,COLORS,DAYS,type PageContent,type Hours,type Span,type Day,type PageIssues,type FormSettings,type BookingSettings,parseBooking,emailAddress,type PagePurpose,type PurposeShow,type PaymentSettings,paymentLink,paymentProviderNames,purposeFlags,newsEnded} from "@/modules/pages";
import {getDestinationIssue,normalizeHttpUrl} from "@/modules/codes";
import {pageImageDimensions,pageImageLimit,stripCanvasImageMetadata,inspectPageImage} from "@/modules/files";
import {format,formatParts,plural,type Locale} from "@/modules/i18n";
import type {ConnectionsMessages} from "@/messages/connections";
import type {PageEditorMessages} from "@/messages/page-editor";
import type {PageMessages} from "@/messages/page";
import {ArtPicker,PagePreview,PageIcon} from "@/app/_components/account/page-preview";
import {Sheet} from "@/app/_components/account/sheet";
import {Icon} from "@/app/_components/icon";
import {accountField,accountHeading,accountPair,accountPrimary,accountQuiet,accountSheetHeading} from "@/app/_components/chrome-classes";
import {savePurpose} from "../page-actions";
type Row="look"|"text"|"button"|"contact"|"hours"|"note"|"form"|"book";
const defaults=()=>Object.fromEntries(DAYS.map(d=>[d,[]])) as unknown as Hours["days"];
const span={from:"09:00",to:"17:00"};
const fieldRow="flex min-w-0 flex-col gap-1 font-medium";
function Field({label,value,onChange,max,type="text",multiline=false,id}:{label:string;value:string;onChange:(s:string)=>void;max?:number;type?:string;multiline?:boolean;id:string}){
  return <label className={fieldRow}>{label}{multiline?<textarea data-testid={id} className={`${accountField} h-auto min-h-24 py-3`} value={value} onChange={e=>onChange(e.target.value)} maxLength={max}/>:<input data-testid={id} className={accountField} value={value} type={type} onChange={e=>onChange(e.target.value)} maxLength={max}/>}</label>;
}
function Toggle({value,onChange,label,id}:{value:boolean;onChange:()=>void;label:string;id:string}){
  return <button type="button" role="switch" aria-label={label} aria-checked={value} data-testid={id} onClick={onChange} className="flex min-h-11 min-w-11 items-center justify-center">
    <span aria-hidden="true" className={`flex h-[30px] w-[52px] items-center rounded-full p-1 ${value?"justify-end bg-evergreen":"justify-start bg-muted"}`}><span className="size-5 rounded-full bg-white"/></span>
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
export function PageEditor({id,slug,initial,locale,origin,link,t,m,unsafe,back,backText,branded,forms,initialForm,pricing,bookingEnabled,initialBooking,conn,calendarReady,bookCopy,purpose,current,keptLink,initialPayment}:{id:string;slug:string;initial:{content:PageContent;version:string|null};locale:Locale;origin:string;link:string;t:PageEditorMessages;m:PageMessages;unsafe:string;back:string;backText:string;branded:boolean;forms:boolean;initialForm:{settings:FormSettings;confirmed:boolean}|null;pricing:string;bookingEnabled:boolean;initialBooking:BookingSettings|null;conn:ConnectionsMessages;calendarReady:boolean;bookCopy:BookingMessages;purpose:PagePurpose;current:PagePurpose|"link";keptLink:string;initialPayment:PaymentSettings|null}){
  const [form,setForm]=useState(initialForm?.settings);
  const [payment,setPayment]=useState(initialPayment?.url??"");
  const [savedPayment,setSavedPayment]=useState(payment);
  const [savedForm,setSavedForm]=useState(JSON.stringify(initialForm?.settings));
  const [book,setBook]=useState<BookingSettings|undefined>(bookingEnabled?(initialBooking??{enabled:false,label:conn.book.label,url:""}):undefined);
  const [savedBook,setSavedBook]=useState(JSON.stringify(book));
  const [content,setContent]=useState(initial.content);
  const [saved,setSaved]=useState(JSON.stringify(initial.content));
  const version=initial.version;
  const [sheet,setSheet]=useState<Row|"preview"|null>(null);
  const [error,setError]=useState("");
  const [errorAt,setErrorAt]=useState<"button"|null>(null);
  const errorLine=useRef<HTMLParagraphElement>(null);
  // "Save" stands at the top or the bottom of a long page: bring the reason into view.
  useEffect(()=>{if(error)errorLine.current?.scrollIntoView({block:"center"});},[error]);
  const [busy,start]=useTransition();
  const [uploading,setUploading]=useState(false);
  const navigating=useRef(false);
  const [leave,setLeave]=useState<string|null>(null);
  const dirty=JSON.stringify(content)!==saved||JSON.stringify(form)!==savedForm||JSON.stringify(book)!==savedBook||payment!==savedPayment;
  const update=(patch:Partial<PageContent>)=>{setContent(c=>({...c,...patch}));};
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{if(navigating.current)return;e.preventDefault();e.returnValue="";};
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
  const selected=content.purposes![purpose]!;
  const show=selected.show;
  const patchPurpose=(patch:Partial<NonNullable<PageContent["purposes"]>[PagePurpose]>&{text?:string;amount?:string;button?:{label:string;url:string}|null;until?:{date:string;timeZone:string}})=>setContent(c=>({...c,purposes:{...c.purposes,[purpose]:{...c.purposes![purpose],...patch}}}));
  const toggleExtra=(key:keyof PurposeShow,row:Row)=>{const enabled=!show[key];patchPurpose({show:{...show,[key]:enabled}});if(enabled&&(row==="contact"?!content.phone&&!content.email&&!content.address:row==="hours"?!content.hours||!DAYS.some(day=>content.hours?.days[day].length):row==="note"?!content.note:row==="form"?!form?.sendTo:row==="button"?!content.button:false))setSheet(row);};
  const news=content.purposes?.news;
  const pay=content.purposes?.pay;
  const switching=current!==purpose;
  const saveLabel=switching?t.purpose.saveSwitch:t.save;
  const providers=new Intl.ListFormat(locale,{type:"disjunction"}).format(paymentProviderNames);
  const flags=purposeFlags(content);
  const fail=(message:string,field?:string,at:"button"|null=null)=>{if(field)document.querySelector<HTMLElement>(`[data-testid="${field}"]`)?.focus();setErrorAt(at);setError(message);};
  const save=()=>{setError("");setErrorAt(null);
    // People paste "shop.ie/menu": add https:// for them, and show it in the field.
    const filled=(b:{label:string;url:string})=>b.label.trim()||b.url.trim()?{label:b.label,url:normalizeHttpUrl(b.url)}:null;
    const clean:PageContent={...content,...(content.button?{button:filled(content.button)}:{}),...(news?{purposes:{...content.purposes,news:{...news,button:news.button&&filled(news.button)}}}:{})};
    const cleanBook=book&&book.mode!=="calendar"?{...book,url:normalizeHttpUrl(book.url)}:book,cleanPayment=normalizeHttpUrl(payment);
    setContent(clean);setBook(cleanBook);setPayment(cleanPayment);
    start(async()=>{
    if(flags.form&&(!form||!emailAddress(form.sendTo.trim()))){if(purpose==="book")setSheet("form");fail(t.error.email,"page-form-email");return;}
    if(flags.booking&&(!cleanBook||!parseBooking({...cleanBook,enabled:true}))){const noLabel=!cleanBook?.label.trim();fail(noLabel?t.error.labelMissing:conn.error.address,noLabel?"page-book-label":"page-book-url");return;}
    if(purpose==="pay"&&!pay?.title.trim()){fail(t.purpose.payFor+" "+t.row.empty+".","purpose-title");return;}
    if(purpose==="pay"&&!paymentLink(cleanPayment)){fail(format(t.purpose.payWrong,{providers}),"purpose-payment-link");return;}
    const button=clean.purposes?.news?.button;
    if(purpose==="news"&&button&&!button.label.trim()){fail(t.error.labelMissing,"purpose-news-label","button");return;}
    if(purpose==="news"&&button&&getDestinationIssue(button.url)){fail(conn.error.address,"purpose-news-url","button");return;}
    if(purpose==="news"&&news?.until&&newsEnded(news.until,new Date())&&news.until.date!==initial.content.purposes?.news?.until?.date){fail(t.purpose.untilPast,"purpose-until");return;}
    const result=await savePurpose(id,version,clean,flags.form?form:undefined,flags.booking?cleanBook:undefined,purpose==="pay"?{url:cleanPayment}:undefined);
    if("version" in result){
      navigating.current=true;
      setSaved(JSON.stringify(clean));setSavedForm(JSON.stringify(form));setSavedBook(JSON.stringify(cleanBook));setSavedPayment(cleanPayment);
      const query=new URLSearchParams();if(switching)query.set("previous",current);if(result.confirmation)query.set("confirmation","1");location.assign(back+(query.size?"?"+query:""));
    }
    else if(result.error==="invalid"){if(result.issues?.purposes||result.issues?.show)setError(t.error.failed);else setError(showError(result.issues));}
    else if(result.error==="unsafe"){if(show.button&&content.button)setSheet("button");setError(unsafe);}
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
    text:content.name||t.row.empty,button:!show.button?t.row.off:content.button?.label||t.row.empty,
    contact:show.contact?([content.phone,content.email,content.address].some(Boolean)?plural(locale,[content.phone,content.email,content.address].filter(Boolean).length,t.row.buttons):t.row.empty):t.row.off,
    hours:show.hours?DAYS.filter(d=>hours.days[d].length).map(d=>dayName(DAYS.indexOf(d))).join(", ")||t.row.empty:t.row.off,
    book:book?.label||t.row.empty,note:show.note?(content.note||t.row.empty):t.row.off,form:form?plural(locale,2+Number(form.message)+Number(form.date),t.row.fields):t.row.off
  };
  const preview=<PagePreview content={content} t={t} m={m} locale={locale} origin={origin} slug={slug} branded={branded} payment={purpose==="pay"?{url:payment}:null} booking={flags.booking&&book?parseBooking({...book,enabled:true}):null} form={flags.form&&form?{message:form.message,date:form.date,stamp:""}:null}/>;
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
    form:form?<><div className="flex items-center justify-between border-y border-line py-3"><div><p className="font-semibold">{t.form.name} · {t.form.contact}</p><p className="text-sm text-muted">{t.form.always}</p></div><Icon name="check" className="text-evergreen-deep"/></div><div className="flex items-center justify-between border-b border-line pb-2"><span>{t.form.message}</span><Toggle id="page-form-message" label={t.form.message} value={form.message} onChange={()=>setForm({...form,message:!form.message})}/></div><div className="flex items-center justify-between border-b border-line pb-2"><span>{t.form.date}</span><Toggle id="page-form-date" label={t.form.date} value={form.date} onChange={()=>setForm({...form,date:!form.date})}/></div><Field id="page-form-email" label={t.form.sendTo} value={form.sendTo} type="email" max={254} onChange={sendTo=>setForm({...form,sendTo})}/></>:<a href={pricing} className={accountQuiet}>{t.inPlans}</a>,
    book:book?<>{(calendarReady||book.mode==="calendar")&&<div className="flex flex-wrap gap-2"><p className="w-full font-medium">{t.purpose.bookWhere}</p><button type="button" className={accountQuiet} aria-pressed={book.mode==="calendar"} disabled={!calendarReady} data-testid="page-book-calendar" onClick={()=>setBook({...book,mode:"calendar",url:""})}>{t.purpose.myCalendar}</button><button type="button" className={accountQuiet} aria-pressed={book.mode!=="calendar"} data-testid="page-book-link-mode" onClick={()=>setBook({...book,mode:"link"})}>{t.purpose.myBookLink}</button></div>}{book.mode==="calendar"?(!calendarReady&&<p>{bookCopy.owner.broken}</p>):<><Field id="page-book-url" label={conn.book.link} type="url" value={book.url} onChange={url=>setBook({...book,url})}/><p className="text-sm text-muted">{conn.book.otherHint}</p></>}<Field id="page-book-label" label={t.field.label} max={30} value={book.label} onChange={label=>setBook({...book,label})}/></>:null,
    note:<Field id="page-note" label={t.field.note} value={content.note} max={600} multiline onChange={note=>update({note})}/>
  };
  const extras: {row:Row;key:keyof PurposeShow;note?:string}[]=[...(purpose==="book"&&forms?[{row:"form" as const,key:"form" as const,note:t.purpose.formExtra}]:[]),{row:"contact",key:"contact"},{row:"hours",key:"hours"},{row:"note",key:"note"},...(show.button||initial.content.purposes?.[purpose]?.show.button?[{row:"button" as const,key:"button" as const}]:[])];
  const rowButton=(row:Row,note?:string)=><button type="button" data-testid={`page-row-${row}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left" onClick={()=>open(row)}>{row==="form"?<Icon name="chat" className="text-evergreen-deep"/>:<PageIcon name={row==="book"?"hours":row}/>}<span className="min-w-0 flex-1"><strong className="block font-semibold">{t.row[row]}</strong><span className="block text-sm text-muted [overflow-wrap:anywhere]">{note??summary[row]}</span></span><Icon name="chevron-right" className="text-muted"/></button>;
  const errorText=error&&!sheet?<p ref={errorLine} role="alert" data-testid="page-save-error" className="text-alert">{error}</p>:null;
  const title=purpose==="news"?t.purpose.newsTitle:purpose==="form"?t.row.form:t.purpose.tile[purpose];
  return <main className="mx-auto w-full max-w-[1000px] px-4 pb-28 pt-5 sm:px-8" data-testid="page-editor">
    <a href={back} className="mb-3 hidden min-h-11 no-underline sm:inline-flex items-center gap-1 text-muted"><Icon name="chevron-left"/>{backText}</a>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h1 className={accountHeading}>{title}</h1><button type="button" onClick={save} disabled={busy||uploading} data-testid="page-save-desktop" className={`${accountPrimary} max-[859.98px]:hidden`}>{saveLabel}</button></div>
    <p className="mb-3 text-muted">{t.purpose.hint[purpose]}</p>
    {switching?<p data-testid="purpose-still-opens" className="mb-5 text-muted">{format(t.purpose.stillOpens,{name:t.purpose.tile[current]})}</p>:<p className="mb-5 text-evergreen-deep [overflow-wrap:anywhere]">{formatParts(t.liveAt,{url:<a key="url" href={link} target="_blank" rel="noopener" className="underline">{link}</a>})}</p>}
    <div className="grid gap-8 min-[860px]:grid-cols-[minmax(0,1fr)_340px]"><div inert={busy} className="min-w-0">
      <div className="flex flex-col gap-4">
        <Field id="purpose-title" label={purpose==="pay"?t.purpose.payFor:t.purpose.heading} value={selected.title} max={60} onChange={title=>patchPurpose({title})}/>
        {purpose==="form"&&fields.form}
        {purpose==="book"&&fields.book}
        {purpose==="news"&&news&&<>
          <Field id="purpose-news-text" label={t.field.text} value={news.text} max={600} multiline onChange={text=>patchPurpose({text})}/>
          <fieldset className="flex min-w-0 flex-col gap-3"><legend className="font-semibold">{t.purpose.buttonOptional}</legend>
          <div className="grid grid-cols-2 items-end gap-2.5"><Field id="purpose-news-label" label={t.field.label} max={30} value={news.button?.label??""} onChange={label=>patchPurpose({button:{label,url:news.button?.url??""}})}/>
          <Field id="purpose-news-url" label={t.field.link} type="url" value={news.button?.url??""} onChange={url=>patchPurpose({button:{label:news.button?.label??"",url}})}/></div>
          {news.button&&<button type="button" className={accountQuiet} onClick={()=>{patchPurpose({button:null});setError("");}}>{t.look.remove}</button>}{errorAt==="button"&&errorText}</fieldset>
          {keptLink?<><Field id="purpose-until" label={t.purpose.until} type="date" value={news.until?.date??""} onChange={date=>patchPurpose({until:date?{date,timeZone:news.until?.timeZone??Intl.DateTimeFormat().resolvedOptions().timeZone}:undefined})}/><p className="text-sm text-muted">{t.purpose.untilHint}</p></>:<p>{format(t.purpose.untilNoLink,{name:t.purpose.tile.link})}</p>}
        </>}
        {purpose==="pay"&&pay&&<><Field id="purpose-amount" label={t.purpose.amount} value={pay.amount} max={20} onChange={amount=>patchPurpose({amount})}/><Field id="purpose-payment-link" label={t.purpose.payLink} value={payment} type="url" onChange={url=>{setPayment(url);setError("");}}/><p className="text-sm text-muted">{format(t.purpose.payHint,{providers})}</p></>}
      </div>
      {!errorAt&&errorText&&<div className="mt-4">{errorText}</div>}
      <h2 className="mt-7 mb-2 font-semibold">{t.purpose.also}</h2><div className="divide-y divide-line border-y border-line">{extras.map(({row,key,note})=><div key={row} className="flex min-h-[76px] items-center gap-2">{rowButton(row,note)}<Toggle id={`page-toggle-${row}`} value={!!show[key]} label={t.row[row]} onChange={()=>toggleExtra(key,row)}/></div>)}</div>
      <h2 className="mt-7 mb-2 font-semibold">{t.purpose.shared}</h2><div className="divide-y divide-line border-y border-line">{(["text","look"] as const).map(row=><div key={row} className="flex min-h-[76px] items-center">{rowButton(row)}</div>)}</div>
    </div><div className="hidden min-[860px]:block">{preview}</div></div>
    <div className="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-line bg-white px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] min-[860px]:hidden"><button type="button" data-testid="page-view" className={accountQuiet} onClick={()=>open("preview")}><PageIcon name="view"/>{t.view}</button><button type="button" data-testid="page-save-mobile" disabled={busy||uploading} className={`${accountPrimary} flex-1`} onClick={save}>{saveLabel}</button></div>
    {sheet&&<Sheet open fullScreen={sheet==="preview"} onClose={()=>setSheet(null)} busy={uploading} label={sheet==="preview"?t.view:t.row[sheet]} testId={`page-sheet-${sheet}`}><h2 className={accountSheetHeading}>{sheet==="preview"?t.view:t.row[sheet]}</h2>{sheet==="preview"?preview:fields[sheet]}{error&&<p role="alert" data-testid="page-field-error" className="text-alert">{error}</p>}<button type="button" data-testid="page-sheet-done" className={accountPrimary} disabled={uploading} onClick={()=>setSheet(null)}>{t.done}</button></Sheet>}
    {leave&&<Sheet open label={t.leave.title} onClose={()=>setLeave(null)} testId="page-leave"><h2 className={accountSheetHeading}>{t.leave.title}</h2><div className={accountPair}><button type="button" className={accountPrimary} onClick={()=>setLeave(null)}>{t.leave.stay}</button><button type="button" className={accountQuiet} onClick={()=>{setSaved(JSON.stringify(content));setSavedForm(JSON.stringify(form));setSavedBook(JSON.stringify(book));setSavedPayment(payment);navigating.current=true;setTimeout(()=>location.assign(leave),0);}}>{t.leave.go}</button></div></Sheet>}
  </main>;
}
