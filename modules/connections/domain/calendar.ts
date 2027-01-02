export const calendarProviders=["google","microsoft"] as const;
export type CalendarProvider=typeof calendarProviders[number];
export const calendarNames={google:"Google Calendar",microsoft:"Outlook"};
export const isCalendarProvider=(s:string):s is CalendarProvider=>calendarProviders.some(p=>p===s);
export const calendarDays=["mon","tue","wed","thu","fri","sat","sun"] as const;
export type CalendarHours=Record<typeof calendarDays[number],{from:string;to:string}[]>;
export type CalendarService={id:string;name:string;minutes:number;price:string};
export type CalendarSettings={calendarId:string;timeZone:string;hours:CalendarHours;services:CalendarService[];breakMinutes:number;noticeMinutes:number;aheadDays:number};
export type CalendarChoice={id:string;name:string;timeZone?:string};
export type CalendarSummary={id:string;provider:CalendarProvider;status:"on"|"broken";settings:CalendarSettings|null};
export type TimeInterval={start:string;end:string};
const time=(v:unknown):v is string=>typeof v==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
const integer=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isInteger(v)&&v>=min&&v<=max;
export const clockMinutes=(s:string)=>Number(s.slice(0,2))*60+Number(s.slice(3));
export function validTimeZone(v:unknown):v is string{if(typeof v!=="string"||v.length>100)return false;try{new Intl.DateTimeFormat("en",{timeZone:v});return true;}catch{return false;}}
export function defaultCalendarSettings(calendarId="",timeZone="Europe/Dublin",hours?:CalendarHours):CalendarSettings{return {calendarId,timeZone,hours:hours??Object.fromEntries(calendarDays.map((d,i)=>[d,i<5?[{from:"09:00",to:"17:00"}]:[]])) as CalendarHours,services:[],breakMinutes:0,noticeMinutes:120,aheadDays:30};}
export function parseCalendarSettings(raw:unknown):CalendarSettings|null{
 if(!raw||typeof raw!=="object")return null;
 const v=raw as Record<string,unknown>;
 if(typeof v.calendarId!=="string"||!v.calendarId||v.calendarId.length>1024||!validTimeZone(v.timeZone)||!integer(v.breakMinutes,0,240)||!integer(v.noticeMinutes,0,10080)||!integer(v.aheadDays,1,90)||!v.hours||typeof v.hours!=="object"||!Array.isArray(v.services)||v.services.length<1||v.services.length>10)return null;
 const hours={} as CalendarHours,spans:{start:number;end:number}[]=[];
 for(const [i,d] of calendarDays.entries()){
  const rows=(v.hours as Record<string,unknown>)[d];if(!Array.isArray(rows)||rows.length>2)return null;hours[d]=[];
  for(const r of rows){if(!r||!time(r.from)||!time(r.to)||r.from===r.to)return null;const start=i*1440+clockMinutes(r.from),end=i*1440+clockMinutes(r.to)+(r.to<r.from?1440:0);spans.push({start,end});hours[d].push({from:r.from,to:r.to});}
 }
 for(let i=0;i<spans.length;i++)for(let j=i+1;j<spans.length;j++)for(const shift of [-10080,0,10080])if(spans[i].start<spans[j].end+shift&&spans[j].start+shift<spans[i].end)return null;
 const services:CalendarService[]=[];
 for(const s of v.services){if(!s||typeof s.id!=="string"||!/^[a-zA-Z0-9-]{1,64}$/.test(s.id)||services.some(x=>x.id===s.id)||typeof s.name!=="string"||!s.name.trim()||Array.from(s.name).length>80||!integer(s.minutes,5,720)||typeof s.price!=="string"||Array.from(s.price).length>60)return null;services.push({id:s.id,name:s.name.trim(),minutes:s.minutes,price:s.price.trim()});}
 return {calendarId:v.calendarId,timeZone:v.timeZone,hours,services,breakMinutes:v.breakMinutes,noticeMinutes:v.noticeMinutes,aheadDays:v.aheadDays};
}
/** Why settings cannot be saved yet, so the owner reads the real reason. */
export function calendarSettingsIssue(s:CalendarSettings):"calendar"|"service"|"name"|"check"|null{
 if(!s.calendarId)return "calendar";
 if(!s.services.length)return "service";
 if(s.services.some(v=>!v.name.trim()))return "name";
 return parseCalendarSettings(s)?null:"check";
}
