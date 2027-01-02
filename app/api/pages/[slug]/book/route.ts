import {bookingContext,bookingMail,availableSlots,makeBooking,bookingByToken,bookingWhen,publicForm,pageOrigin} from "@/modules/pages/server";
import {shiftCalendarDate,validCalendarDate} from "@/modules/connections";
import {isLocale,href,format,plural,type Locale} from "@/modules/i18n";
import {after} from "next/server";
import copy from "@/messages/booking";
import pageCopy from "@/messages/page";
import {addToCalendar,document,esc,link,bookUrl,detailsView,servicesView,fallback} from "./view";
const locale=(u:URL):Locale=>{const l=u.searchParams.get("lang")??"";return isLocale(l)?l:"en";};
const sender=(r:Request)=>r.headers.get("x-vercel-forwarded-for")?.split(",")[0]??"unknown";
export async function GET(request:Request,{params}:RouteContext<"/api/pages/[slug]/book">){
 const slug=(await params).slug.toLowerCase(),u=new URL(request.url),lang=locale(u),t=await copy.load(lang),ctx=await bookingContext(slug).catch(()=>null);
 if(!ctx)return document(lang,t.visitor.book,esc(t.visitor.failed),404);
 const {page,calendar}=ctx,m=await pageCopy.load(lang),unavailable=async()=>document(lang,page.name,fallback(page,slug,t,lang,m,await publicForm(ctx.code).catch(()=>null),pageOrigin()),503);
 if(!calendar)return unavailable();
 const s=calendar.settings,serviceId=u.searchParams.get("service")??(s.services.length===1?s.services[0].id:""),service=s.services.find(v=>v.id===serviceId);
 if(!service)return document(lang,page.name,servicesView(s,slug,lang,t));
 const from=u.searchParams.get("from")??"",start=u.searchParams.get("start")??"",day=u.searchParams.get("day")??"",slots=await availableSlots(slug,serviceId,from,sender(request)).catch(()=>null);
 if(!slots)return unavailable();
 if(start&&slots.days.some(d=>d.starts.includes(start)))return document(lang,page.name,detailsView(s,slug,lang,t,serviceId,start,m.form.privacy));
 const dateLabel=(d:string)=>new Intl.DateTimeFormat(lang,{dateStyle:"full",timeZone:"UTC"}).format(new Date(d+"T12:00:00Z")),selected=slots.days.find(d=>d.date===day);
 const dayLinks=slots.days.map(d=>link(bookUrl(slug,lang,{service:serviceId,from,day:d.date}),dateLabel(d.date),"booking-day-"+d.date)).join("");
 const times=selected?`<h2>${esc(t.visitor.time)}</h2><div class="times">${selected.starts.map(v=>link(bookUrl(slug,lang,{service:serviceId,from,day,start:v}),new Intl.DateTimeFormat(lang,{timeZone:s.timeZone,hour:"numeric",minute:"2-digit",timeZoneName:"short"}).format(new Date(v)),"booking-time-"+v)).join("")}</div>${selected.starts.length?"":`<p>${esc(t.visitor.none)}</p>`}`:"";
 const first=slots.days[0]?.date,last=slots.days.at(-1)?.date;
 return document(lang,page.name,`<p>${esc(service.name+" · "+plural(lang,service.minutes,t.visitor.minutes)+(service.price?" · "+service.price:""))}</p><p>${esc(format(t.visitor.zone,{zone:s.timeZone}))}</p><h2>${esc(t.visitor.day)}</h2>${dayLinks||`<p>${esc(t.visitor.none)}</p>`}${times}${first&&validCalendarDate(from)?link(bookUrl(slug,lang,{service:serviceId,from:shiftCalendarDate(first,-7)}),t.visitor.earlier):""}${last?link(bookUrl(slug,lang,{service:serviceId,from:shiftCalendarDate(last,1)}),t.visitor.later):""}${s.services.length>1?link(bookUrl(slug,lang),t.visitor.service):""}`);
}
export async function POST(request:Request,{params}:RouteContext<"/api/pages/[slug]/book">){
 const slug=(await params).slug.toLowerCase(),lang=locale(new URL(request.url)),t=await copy.load(lang);
 if(!request.body||!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded"))return new Response(null,{status:400});
 const reader=request.body.getReader(),chunks:Uint8Array[]=[];let size=0;for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();return new Response(null,{status:413});}chunks.push(value);}
 const data=new URLSearchParams(Buffer.concat(chunks).toString()),get=(k:string)=>data.get(k)??"",result=await makeBooking(slug,{service:get("service"),start:get("start"),name:get("name"),email:get("email"),stamp:get("stamp"),trap:get("website")},lang,sender(request)).catch(()=>({issue:"failed" as const}));
 if("token" in result&&result.token){const row=await bookingByToken(result.token);if(row){
  const sending=bookingMail(row.id).catch(()=>{});let timer:ReturnType<typeof setTimeout>|undefined;try{await Promise.race([sending,new Promise<void>(r=>{timer=setTimeout(r,3000);})]);}finally{clearTimeout(timer);}after(()=>sending);
  const sent=(await bookingByToken(result.token))?.visitor_sent_at,url=href(lang,"/booking/"+result.token);return document(lang,t.visitor.doneTitle,`<p>${esc(row.page_name+" · "+bookingWhen(row,lang)+" · "+row.time_zone)}</p>${sent?`<p>${esc(t.visitor.doneText)}</p>`:""}${link(url,t.mailVisitor.manage,"booking-manage")}${addToCalendar(row,url,t.visitor.addCalendar)}`);
 }}
 const ctx=await bookingContext(slug).catch(()=>null),name=ctx?.page.name??"";
 return document(lang,name||t.visitor.book,`<p role="alert">${esc(format(t.visitor[result.issue??"failed"],{name}))}</p>${link(bookUrl(slug,lang,{service:get("service")}),t.visitor.another)}`,409);
}
