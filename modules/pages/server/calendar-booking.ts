import "server-only";
import {createHash,createHmac,randomUUID} from "node:crypto";
import {serviceSupabase,optionalEnv,requireEnv} from "@/modules/core/server";
import {getCodeBySlug,getCodeById} from "@/modules/codes/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {CalendarError,calendarSummary,withCalendarClient,type CalendarClient} from "@/modules/connections/server";
import {calendarDate,shiftCalendarDate,freeSlots,type CalendarSettings,type CalendarService,type TimeInterval} from "@/modules/connections";
import {getUserEmails,getUserLanguage} from "@/modules/auth/server";
import {hasPermission,type AccountContext} from "@/modules/workspaces/server";
import {sendEmail} from "@/modules/notifications/server";
import {emailDocument,html,paragraph,button} from "@/modules/notifications";
import {format,type Locale,href} from "@/modules/i18n";
import copy from "@/messages/booking";
import {workingPage} from "./flags.ts";
import {editorBooking} from "./booking.ts";
import {getPage,pageOrigin} from "./repository.ts";
import {emailAddress} from "../domain/requests.ts";
import {verifyStamp,senderHash} from "../domain/stamp.ts";
import {bookingWhen,bookingIcs,bookingGoogleUrl} from "../domain/booking-visit.ts";
const db=serviceSupabase,key=()=>optionalEnv("DIGEST_SIGNING_SECRET")??"bookings:"+requireEnv("SUPABASE_SECRET_KEY");
const tokenFor=(id:string)=>createHmac("sha256",key()).update("booking:"+id).digest("base64url"),hash=(token:string)=>createHash("sha256").update(token).digest("hex");
export type BookingRow={id:string;account_id:string;code_id:string|null;connection_id:string;calendar_id:string;service:CalendarService;page_name:string;place:string;time_zone:string;starts_at:string;ends_at:string;name:string;email:string;status:"held"|"booked"|"cancelled";event_id:string|null;lang:Locale;created_at:string;visitor_sent_at:string|null;owner_sent_at:string|null};
export async function bookingContext(slug:string){
 if(!/^[a-z0-9-]{1,48}$/.test(slug))return null;const code=await getCodeBySlug(slug);if(!workingPage(code))return null;
 const [page,booking,ent,calendar]=await Promise.all([getPage(code.id,code.name??slug),editorBooking(code.id,code.ownerId),getEntitlements(code.ownerId).catch(()=>null),calendarSummary(code.ownerId).catch(()=>null)]);
 return {code,page,booking,calendar:booking?.enabled&&booking.mode==="calendar"&&ent&&can(ent,"page_booking")&&calendar?.status==="on"&&calendar.settings?{...calendar,settings:calendar.settings}:null};
}
const bounds=(s:CalendarSettings)=>{const today=calendarDate(new Date(),s.timeZone);return {start:shiftCalendarDate(today,-1)+"T00:00:00Z",end:shiftCalendarDate(today,s.aheadDays+2)+"T00:00:00Z"};};
const cache=new Map<string,{until:number;busy:TimeInterval[]}>();
async function outstanding(accountId:string,calendarId:string){const {data,error}=await db().from("page_bookings").select("*").eq("account_id",accountId).eq("calendar_id",calendarId).in("status",["held","booked"]).gt("ends_at",new Date().toISOString()).returns<BookingRow[]>();if(error)throw new Error("Booking unavailable");return data??[];}
const intervals=(rows:BookingRow[])=>rows.map(r=>({start:r.starts_at,end:r.ends_at}));
async function reconcile(c:CalendarClient,rows:BookingRow[],busy:TimeInterval[],range:{start:string;end:string},breakMinutes:number){
 const stale=rows.filter(r=>r.status==="booked"&&Date.parse(r.starts_at)>=Date.parse(range.start)&&Date.parse(r.ends_at)<=Date.parse(range.end)&&!busy.some(b=>Date.parse(b.start)<Date.parse(r.ends_at)&&Date.parse(b.end)>Date.parse(r.starts_at)));
 await Promise.all(stale.slice(0,5).map(async r=>{const event=await c.find(r.calendar_id,r.id,r.event_id);if(!event){await db().from("page_bookings").update({status:"cancelled"}).eq("id",r.id).eq("status","booked");return;}if(Date.parse(event.start)===Date.parse(r.starts_at)&&Date.parse(event.end)===Date.parse(r.ends_at))return;const padded=new Date(Date.parse(event.end)+breakMinutes*60000).toISOString();const {error}=await db().from("page_bookings").update({starts_at:event.start,ends_at:event.end,during:"["+event.start+","+padded+")"}).eq("id",r.id).eq("status","booked");if(error)throw new Error("Booking unavailable");}));
}
export async function availableSlots(slug:string,serviceId:string,from:string,ip:string){let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([readSlots(slug,serviceId,from,ip),new Promise<null>(r=>{timer=setTimeout(()=>r(null),4000);})]);}finally{clearTimeout(timer);}}
async function readSlots(slug:string,serviceId:string,from:string,ip:string){
 const ctx=await bookingContext(slug);if(!ctx?.calendar)return null;const {code,calendar}=ctx,s=calendar.settings,service=s.services.find(x=>x.id===serviceId);if(!service)return null;
 const {data}=await db().rpc("calendar_slot_limit",{p_account:code.ownerId,p_code:code.id,p_sender:senderHash(key(),ip),p_previous_sender:senderHash(key(),ip,new Date(Date.now()-86400000)),p_stamp:randomUUID()});if(!data)return null;
 const range=bounds(s),ck=calendar.id+"|"+s.calendarId+"|"+JSON.stringify(range),hit=cache.get(ck);let busy:TimeInterval[];
 if(hit&&hit.until>Date.now())busy=hit.busy;
 else{busy=await withCalendarClient(calendar.id,code.ownerId,async(c,fresh)=>{if(JSON.stringify(fresh.settings)!==JSON.stringify(s))throw new Error("Changed");const rows=await outstanding(code.ownerId,s.calendarId),result=await c.busy(s.calendarId,range.start,range.end);await reconcile(c,rows,result,range,s.breakMinutes);return result;});if(cache.size>=100)cache.clear();const entry={until:Date.now()+60000,busy};cache.set(ck,entry);setTimeout(()=>{if(cache.get(ck)===entry)cache.delete(ck);},60000).unref();}
 return {timeZone:s.timeZone,days:freeSlots({...s,service,busy,bookings:intervals(await outstanding(code.ownerId,s.calendarId)),now:new Date(),from})};
}
export async function makeBooking(slug:string,raw:{service:string;start:string;name:string;email:string;stamp:string;trap:string},lang:Locale,ip:string){
 const ctx=await bookingContext(slug);if(!ctx?.calendar||!ctx.booking)return {issue:"notNow" as const};
 const name=raw.name.trim(),email=raw.email.trim().toLowerCase();
 if(raw.trap||!verifyStamp(key(),"booking:"+slug,raw.stamp)||!name||name.length>100||!emailAddress(email)||!Number.isFinite(Date.parse(raw.start)))return {issue:"failed" as const};
 const {code,calendar,page,booking}=ctx;
 try{return await withCalendarClient(calendar.id,code.ownerId,async(c,fresh,lock)=>{
  const s=fresh.settings,service=s?.services.find(x=>x.id===raw.service);if(!s||!service)return {issue:"notNow" as const};
  const start=new Date(raw.start).toISOString(),end=new Date(Date.parse(start)+service.minutes*60000).toISOString(),now=new Date(),from=calendarDate(new Date(start),s.timeZone);
  if(!freeSlots({...s,service,busy:[],bookings:[],now,from,days:1}).some(d=>d.starts.includes(start)))return {issue:"taken" as const};
  const id=randomUUID(),token=tokenFor(id);
  const {data,error}=await db().rpc("hold_page_booking",{p_account:code.ownerId,p_code:code.id,p_connection:calendar.id,p_lock:lock,p_id:id,p_stamp:raw.stamp,p_sender:senderHash(key(),ip),p_previous_sender:senderHash(key(),ip,new Date(Date.now()-86400000)),p_settings:booking,p_data:{calendarId:s.calendarId,start,end,service,pageName:page.name,place:page.address,zone:s.timeZone,name,email,hash:hash(token),lang}});
  if(error||data!=="held")return {issue:(data==="taken"?"taken":data==="tooMany"?"tooMany":"failed") as "taken"|"tooMany"|"failed"};
  const release=()=>db().from("page_bookings").delete().eq("id",id).eq("status","held");let busy:TimeInterval[];
  try{const b=bounds(s);busy=await c.busy(s.calendarId,b.start,b.end);}catch(e){await release();throw e;}
  if(!freeSlots({...s,service,busy,bookings:[],now:new Date(),from,days:1}).some(d=>d.starts.includes(start))){await release();return {issue:"taken" as const};}
  let eventId:string;try{eventId=await c.create(s.calendarId,id,service.name+" — "+name,start,end);}catch(e){if(e instanceof CalendarError&&e.reason!=="unavailable")await release();throw e;}
  const {data:saved}=await db().rpc("book_page_booking",{p_id:id,p_connection:calendar.id,p_lock:lock,p_event:eventId});if(!saved)return {issue:"failed" as const};cache.clear();return {token};
 });}catch{return {issue:"failed" as const};}
}
export async function bookingByToken(token:string){if(!/^[\w-]{43}$/.test(token))return null;const {data}=await db().from("page_bookings").select("*").eq("cancel_hash",hash(token)).neq("status","held").maybeSingle<BookingRow>();return data;}
export async function bookingMail(id:string,cancelled=false){
 const {data:r}=await db().from("page_bookings").select("*").eq("id",id).maybeSingle<BookingRow>();if(!r||r.status!==(cancelled?"cancelled":"booked"))return;
 const [t,ownerLang,emails]=await Promise.all([copy.load(r.lang),getUserLanguage(r.account_id),getUserEmails([r.account_id])]),owner=emails.get(r.account_id),ownerT=await copy.load(ownerLang),when=bookingWhen(r,r.lang),ownerWhen=bookingWhen(r,ownerLang),link=pageOrigin()+href(r.lang,"/booking/"+tokenFor(id));
 const subject=format(cancelled?t.mailVisitor.cancelSubject:t.mailVisitor.subject,{name:r.page_name,when}),ownerSubject=format(cancelled?ownerT.mailOwner.cancelSubject:ownerT.mailOwner.subject,{visitor:r.name,when:ownerWhen}),details=[r.page_name,r.service.name,when,r.time_zone,r.place].filter(Boolean).join(" · "),ownerDetails=[r.page_name,r.service.name,ownerWhen,r.time_zone,r.place].filter(Boolean).join(" · ");
 for(const [to,sub,lang,body,isVisitor,sent] of [[r.email,subject,r.lang,details,true,r.visitor_sent_at],[owner,ownerSubject,ownerLang,ownerDetails+" · "+r.name+" · "+r.email+" · "+(cancelled?"":ownerT.mailOwner.text),false,r.owner_sent_at]] as const){
  if(!to||!cancelled&&sent)continue;
  const result=await sendEmail({to,subject:sub.replace(/[\r\n]/g," "),text:body+(isVisitor&&!cancelled?"\n"+link+"\n"+t.visitor.addCalendar+" (Google): "+bookingGoogleUrl(r):""),html:emailDocument({title:sub,preheader:body,brand:"Lifetime QR Code",lang,body:html(paragraph(body),...(isVisitor&&!cancelled?[button(t.mailVisitor.manage,link),button(t.visitor.addCalendar+" (Google)",bookingGoogleUrl(r))]:[])),footer:html("Lifetime QR Code")}),attachments:isVisitor&&!cancelled?[{filename:"booking.ics",content:bookingIcs(r),contentType:"text/calendar"}]:undefined,idempotencyKey:"calendar-"+id+"-"+(isVisitor?"visitor":"owner")+"-"+(cancelled?"cancel":"book")});
  if(result.state==="sent"&&!cancelled)await db().from("page_bookings").update(isVisitor?{visitor_sent_at:new Date().toISOString()}:{owner_sent_at:new Date().toISOString()}).eq("id",id);
 }
}
export async function cancelBooking(token:string){
 const r=await bookingByToken(token);if(!r||r.status!=="booked"||Date.parse(r.starts_at)<=Date.now())return false;
 try{return await withCalendarClient(r.connection_id,r.account_id,async c=>{const current=await bookingByToken(token);if(!current||current.status!=="booked"||Date.parse(current.starts_at)<=Date.now())return false;const event=await c.find(current.calendar_id,current.id,current.event_id);if(event)await c.remove(current.calendar_id,event.id);const {data}=await db().from("page_bookings").update({status:"cancelled"}).eq("id",r.id).eq("status","booked").select("id").maybeSingle();if(!data)return false;cache.clear();return true;});}catch{return false;}
}
export async function bookingSlug(r:BookingRow){const code=r.code_id?await getCodeById(r.code_id):null;return code?.ownerId===r.account_id?code.slug:null;}
export async function listPageBookings(a:AccountContext){if(!hasPermission(a,"requests.manage"))return [];const {data}=await db().from("page_bookings").select("*").eq("account_id",a.accountId).not("event_id","is",null).order("starts_at",{ascending:false}).limit(100).returns<BookingRow[]>();return data??[];}
export async function nextPageBooking(a:AccountContext){if(!hasPermission(a,"requests.manage"))return null;const {data}=await db().from("page_bookings").select("*").eq("account_id",a.accountId).eq("status","booked").gt("starts_at",new Date().toISOString()).order("starts_at").limit(1).maybeSingle<BookingRow>();return data;}
export async function exportPageBookings(a:AccountContext){if(!hasPermission(a,"requests.manage"))return [];const all:BookingRow[]=[];for(let offset=0;;offset+=500){const {data,error}=await db().from("page_bookings").select("*").eq("account_id",a.accountId).not("event_id","is",null).order("starts_at").order("id").range(offset,offset+499).returns<BookingRow[]>();if(error)throw new Error("Booking unavailable");all.push(...(data??[]));if(!data||data.length<500)return all;}}
export async function cleanCalendarBookings(){
 const {data:held}=await db().from("page_bookings").select("*").eq("status","held").lt("created_at",new Date(Date.now()-120000).toISOString()).limit(100).returns<BookingRow[]>();
 for(const r of held??[])try{await withCalendarClient(r.connection_id,r.account_id,async c=>{const {data:fresh}=await db().from("page_bookings").select("*").eq("id",r.id).eq("status","held").maybeSingle<BookingRow>();if(!fresh)return;const event=await c.find(fresh.calendar_id,fresh.id,fresh.event_id);if(event)await c.remove(fresh.calendar_id,event.id);await db().from("page_bookings").delete().eq("id",r.id).eq("status","held");});}catch{/* retry on next run */}
 const {data:unsent}=await db().from("page_bookings").select("id").eq("status","booked").or("visitor_sent_at.is.null,owner_sent_at.is.null").gt("starts_at",new Date().toISOString()).limit(50);for(const r of unsent??[])await bookingMail(r.id).catch(()=>{});
 const cutoff=new Date(Date.now()+86400000);cutoff.setUTCFullYear(cutoff.getUTCFullYear()-2);await db().from("page_bookings").delete().lt("ends_at",cutoff.toISOString());await db().from("booking_limits").update({sender:""}).lt("created_at",new Date(Date.now()-23*3600000).toISOString()).neq("sender","");await db().from("booking_limits").delete().lt("created_at",new Date(Date.now()-86400000).toISOString());
}
