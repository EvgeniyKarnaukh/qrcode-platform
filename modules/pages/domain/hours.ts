import { DAYS, type Hours, type Span } from "./content.ts";
import type { PageMessages } from "@/messages/page";
import { format, intlLocale, type Locale } from "@/modules/i18n";

const minutes = (s:string) => Number(s.slice(0,2))*60+Number(s.slice(3));
const timeLabel = (t:string,lang:Locale) => new Intl.DateTimeFormat(intlLocale(lang), {hour:"numeric",minute:"2-digit",hourCycle:"h23",timeZone:"UTC"}).format(new Date(Date.UTC(2026,0,1,0,minutes(t))));
const dayLabel = (i:number,lang:Locale) => new Intl.DateTimeFormat(intlLocale(lang), {weekday:"short",timeZone:"UTC"}).format(new Date(Date.UTC(2026,0,5+i)));
export function openingHours(hours:Hours, now:Date, lang:Locale, t:PageMessages) {
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:hours.timeZone,weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
  const part = (k:string) => parts.find(p=>p.type===k)?.value ?? "";
  const day = DAYS.indexOf(part("weekday").toLowerCase() as typeof DAYS[number]);
  const minute = Number(part("hour"))*60+Number(part("minute"));
  const at = (offset:number) => hours.days[DAYS[(day+offset+7)%7]];
  const spans = at(0).toSorted((a,b)=>a.from.localeCompare(b.from));
  const open = spans.find(s=>minute>=minutes(s.from) && (s.to<s.from || minute<minutes(s.to))) ??
    at(-1).find(s=>s.to<s.from && minute<minutes(s.to));
  let status = open ? format(t.openUntil,{time:timeLabel(open.to,lang)}) : t.closed;
  if (!open) {
    for(let offset=0;offset<=7;offset++){
      const next = at(offset).toSorted((a,b)=>a.from.localeCompare(b.from)).find(s=>offset>0 || minutes(s.from)>minute);
      if(next){ status=offset===0?format(t.opensAt,{time:timeLabel(next.from,lang)}):format(t.opensOn,{day:dayLabel((day+offset)%7,lang),time:timeLabel(next.from,lang)});break; }
    }
  }
  const groups:{start:number;end:number;spans:Span[]}[]=[];
  DAYS.forEach((d,i)=>{const spans=hours.days[d];const last=groups.at(-1);if(last && JSON.stringify(last.spans)===JSON.stringify(spans))last.end=i;else groups.push({start:i,end:i,spans});});
  return {status, rows:groups.map(g=>({day:g.start===g.end?dayLabel(g.start,lang):new Intl.DateTimeFormat(intlLocale(lang),{weekday:"short",timeZone:"UTC"}).formatRange(new Date(Date.UTC(2026,0,5+g.start)),new Date(Date.UTC(2026,0,5+g.end))),time:g.spans.length?g.spans.map(s=>format(t.span,{from:timeLabel(s.from,lang),to:timeLabel(s.to,lang)})).join(" · "):t.closed}))};
}
