import {calendarDays,clockMinutes,type CalendarHours,type CalendarService,type TimeInterval} from "./calendar.ts";
const minute=60000,day=86400000;
const fmt=(zone:string)=>new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
function wall(f:Intl.DateTimeFormat,at:number){const v=Object.fromEntries(f.formatToParts(new Date(at)).map(p=>[p.type,p.value]));return Date.UTC(+v.year,+v.month-1,+v.day,+v.hour,+v.minute);}
const dateKey=(t:number)=>new Date(t).toISOString().slice(0,10);
export const calendarDate=(now:Date,zone:string)=>dateKey(wall(fmt(zone),now.getTime()));
export const validCalendarDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&dateKey(Date.parse(s))===s;
export const shiftCalendarDate=(s:string,days:number)=>dateKey(Date.parse(s)+days*day);
export type SlotInput={hours:CalendarHours;busy:TimeInterval[];bookings:TimeInterval[];service:Pick<CalendarService,"minutes">;breakMinutes:number;now:Date;timeZone:string;noticeMinutes?:number;aheadDays?:number;from?:string;days?:number};
export function freeSlots(input:SlotInput){
 const {hours,busy,bookings,service,breakMinutes,now,timeZone}=input,f=fmt(timeZone),base=Date.parse(calendarDate(now,timeZone)),until=base+(input.aheadDays??30)*day,from=input.from&&validCalendarDate(input.from)?Math.max(base,Date.parse(input.from)):base;
 const earliest=now.getTime()+(input.noticeMinutes??120)*minute,buffer=breakMinutes*minute,taken=[...busy,...bookings].map(x=>({start:Date.parse(x.start),end:Date.parse(x.end)})),result=new Map<string,Set<string>>();
 for(let anchor=from-day;anchor<=until;anchor+=day){
  const weekday=calendarDays[(new Date(anchor).getUTCDay()+6)%7],offsets=new Set<number>();
  for(let sample=anchor-2*day;sample<=anchor+3*day;sample+=6*3600000)offsets.add(wall(f,sample)-sample);
  const instants=(local:number)=>[...offsets].map(o=>local-o).filter(t=>wall(f,t)===local).sort((a,b)=>a-b);
  const boundary=(local:number)=>{for(let n=0;n<=180;n++){const list=instants(local+n*minute);if(list.length)return list;}return [];};
  for(const span of hours[weekday]){
   const first=anchor+clockMinutes(span.from)*minute,last=anchor+clockMinutes(span.to)*minute+(span.to<span.from?day:0),lo=boundary(first)[0],hi=boundary(last).at(-1);if(lo===undefined||hi===undefined)continue;
   for(let local=first;local<last;local+=15*minute){if(local<from||local>=until+day)continue;const d=dateKey(local);if(!result.has(d))result.set(d,new Set());
    for(const start of instants(local)){const end=start+service.minutes*minute;if(start<earliest||start<lo||end>hi||wall(f,end)>last||taken.some(x=>start<x.end+buffer&&end+buffer>x.start))continue;result.get(d)!.add(new Date(start).toISOString());}
   }
  }
  if(result.size>=(input.days??5)+1)break;
 }
 return [...result.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(0,input.days??5).map(([date,starts])=>({date,starts:[...starts].sort()}));
}
