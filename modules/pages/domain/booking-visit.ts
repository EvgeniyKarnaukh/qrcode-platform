import type {Locale} from "@/modules/i18n";
export type BookingVisit={id:string;time_zone:string;starts_at:string;ends_at:string;page_name:string;service:{name:string};place:string;created_at?:string};
export function bookingWhen(r:BookingVisit,lang:Locale){return new Intl.DateTimeFormat(lang,{timeZone:r.time_zone,dateStyle:"full",timeStyle:"short"}).format(new Date(r.starts_at));}
const esc=(s:string)=>s.replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/[,;]/g,x=>"\\"+x);
const date=(s:string)=>new Date(s).toISOString().replace(/[-:]|\.\d{3}/g,"");
export function bookingIcs(r:BookingVisit){return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Lifetime QR Code//Booking//EN","BEGIN:VEVENT","UID:"+r.id+"@lifetimeqrcode.com","DTSTAMP:"+date(r.created_at??r.starts_at),"DTSTART:"+date(r.starts_at),"DTEND:"+date(r.ends_at),"SUMMARY:"+esc(r.page_name+" — "+r.service.name),"LOCATION:"+esc(r.place),"END:VEVENT","END:VCALENDAR",""].map(line=>{let result="",length=0;for(const char of line){const bytes=new TextEncoder().encode(char).length;if(length+bytes>75){result+="\r\n ";length=1;}result+=char;length+=bytes;}return result;}).join("\r\n");}
/** Opens Google Calendar with the visit filled in. Android only downloads a calendar file. */
export function bookingGoogleUrl(r:BookingVisit){return "https://calendar.google.com/calendar/render?"+new URLSearchParams({action:"TEMPLATE",text:r.page_name+" — "+r.service.name,dates:date(r.starts_at)+"/"+date(r.ends_at),...(r.place?{location:r.place}:{})});}
