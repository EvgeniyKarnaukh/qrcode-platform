import {bookingByToken,bookingWhen,bookingIcs,cancelBooking,bookingSlug,bookingMail} from "@/modules/pages/server";
import {isLocale,href} from "@/modules/i18n";
import {after} from "next/server";
import copy from "@/messages/booking";
import {addToCalendar,document,esc,link,bookUrl,field} from "@/app/api/pages/[slug]/book/view";
export async function GET(request:Request,{params}:RouteContext<"/[lang]/booking/[token]">){
 const {lang:raw,token}=await params,lang=isLocale(raw)?raw:"en",t=await copy.load(lang),r=await bookingByToken(token);
 if(!r)return document(lang,t.manage.title,esc(t.manage.past),404);
 const u=new URL(request.url),url=href(lang,"/booking/"+token);
 if(u.searchParams.has("ics")&&r.status==="booked")return new Response(bookingIcs(r),{headers:{"Content-Type":"text/calendar; charset=utf-8","Content-Disposition":'attachment; filename="booking.ics"',"Cache-Control":"no-store","X-Robots-Tag":"noindex","Referrer-Policy":"no-referrer"}});
 const slug=await bookingSlug(r),details=`<p>${esc(r.page_name+" · "+r.service.name+" · "+bookingWhen(r,lang)+" · "+r.time_zone)}</p><p>${esc(r.place)}</p>`;
 if(r.status==="cancelled")return document(lang,t.manage.title,details+`<p>${esc(t.manage.cancelled)}</p>`+(slug?link(bookUrl(slug,lang),t.visitor.another):""));
 if(Date.parse(r.starts_at)<=Date.now())return document(lang,t.manage.title,details+`<p>${esc(t.manage.past)}</p>`);
 if(u.searchParams.has("cancel")||u.searchParams.has("change"))return document(lang,t.manage.title,details+`<p>${esc(t.manage.ask)}</p><form method="post" action="${esc(url)}">${field("confirm","yes")}${field("change",u.searchParams.has("change")?"yes":"no")}<button data-testid="booking-confirm-cancel">${esc(t.manage.cancel)}</button></form>`+link(url,t.manage.keep));
 return document(lang,t.manage.title,details+link(url+"?cancel=1",t.manage.cancel,"booking-cancel")+link(url+"?change=1",t.visitor.another,"booking-change")+addToCalendar(r,url,t.visitor.addCalendar));
}
export async function POST(request:Request,{params}:RouteContext<"/[lang]/booking/[token]">){
 const {lang:raw,token}=await params,lang=isLocale(raw)?raw:"en",t=await copy.load(lang);
 if(!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded"))return new Response(null,{status:400});
 const reader=request.body?.getReader(),chunks:Uint8Array[]=[];let size=0;if(reader)for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1024){await reader.cancel();return new Response(null,{status:413});}chunks.push(value);}
 const form=new URLSearchParams(Buffer.concat(chunks).toString()),r=await bookingByToken(token);if(!r||form.get("confirm")!=="yes"||!await cancelBooking(token))return document(lang,t.manage.title,esc(t.visitor.failed),409);
 after(()=>bookingMail(r.id,true).catch(()=>{}));const slug=await bookingSlug(r);
 return new Response(null,{status:303,headers:{Location:form.get("change")==="yes"&&slug?bookUrl(slug,lang):href(lang,"/booking/"+token),"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
}
