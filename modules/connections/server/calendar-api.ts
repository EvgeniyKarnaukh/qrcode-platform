import {createHash} from "node:crypto";
import {request as httpsRequest} from "node:https";
import {request as httpRequest} from "node:http";
import type {CalendarProvider,CalendarChoice,TimeInterval} from "../domain/calendar.ts";
export type CalendarSecret={access:string;refresh:string;expires:number};
export class CalendarError extends Error{readonly reason:"authorization"|"unavailable"|"rejected";constructor(reason:CalendarError["reason"]){super(reason);this.reason=reason;}}
const google="https://www.googleapis.com/calendar/v3",graph="https://graph.microsoft.com/v1.0",ms="https://login.microsoftonline.com/common/oauth2/v2.0";
const scopes={google:"https://www.googleapis.com/auth/calendar.events.owned https://www.googleapis.com/auth/calendar.freebusy https://www.googleapis.com/auth/calendar.calendarlist.readonly",microsoft:"https://graph.microsoft.com/Calendars.ReadWrite offline_access https://graph.microsoft.com/User.Read"};
const credentials=(p:CalendarProvider)=>{const prefix=p==="google"?"GOOGLE_CALENDAR":"MICROSOFT";return {client_id:process.env[prefix+"_CLIENT_ID"]??"",client_secret:process.env[prefix+"_CLIENT_SECRET"]??""};};
export const calendarEnabled=(p:CalendarProvider)=>{const c=credentials(p);return !!(process.env.CONNECTIONS_KEY&&process.env.RESEND_API_KEY&&c.client_id&&c.client_secret);};
const callback=(p:CalendarProvider,origin:string)=>origin+"/api/connections/"+p+"/callback";
export function calendarAuthorization(p:CalendarProvider,origin:string,state:string,verifier:string){
 const u=new URL(p==="google"?"https://accounts.google.com/o/oauth2/v2/auth":ms+"/authorize");
 u.search=new URLSearchParams({client_id:credentials(p).client_id,redirect_uri:callback(p,origin),response_type:"code",scope:scopes[p],state,code_challenge_method:"S256",code_challenge:createHash("sha256").update(verifier).digest("base64url"),...(p==="google"?{access_type:"offline",prompt:"consent"}:{response_mode:"query",prompt:"select_account"})}).toString();return u;
}
type Reply={status:number;data:unknown};
export type CalendarHttp=(url:URL,method:string,headers:Record<string,string>,body?:string,timeout?:number)=>Promise<Reply>;
export const calendarHttp:CalendarHttp=(url,method,headers,body,timeout=4000)=>new Promise((resolve,reject)=>{
 const fail=()=>reject(new CalendarError("unavailable"));
 if(url.protocol!=="https:"||!["www.googleapis.com","oauth2.googleapis.com","graph.microsoft.com","login.microsoftonline.com"].includes(url.hostname)||url.username||url.password||url.port)return fail();
 let target=url;
 if(process.env.CALENDAR_TEST_BASE&&process.env.VERCEL_ENV!=="production"&&process.env.SITE_URL==="http://localhost:3000"){try{const base=new URL(process.env.CALENDAR_TEST_BASE);if(base.protocol!=="http:"||!["localhost","127.0.0.1"].includes(base.hostname))return fail();target=new URL("/"+url.hostname+url.pathname+url.search,base);}catch{return fail();}}
 const req=(target.protocol==="https:"?httpsRequest:httpRequest)(target,{method,headers:{...headers,...(body?{"Content-Length":String(Buffer.byteLength(body))}:{})},signal:AbortSignal.timeout(timeout),agent:false},res=>{
  const chunks:Buffer[]=[];let size=0;res.on("data",(chunk:Buffer)=>{size+=chunk.length;if(size>1048576){res.destroy();fail();}else chunks.push(chunk);});res.on("error",fail);res.on("end",()=>{let data:unknown=null;try{data=JSON.parse(Buffer.concat(chunks).toString());}catch{/* empty */}resolve({status:res.statusCode??500,data});});
 });req.on("error",fail);req.end(body);
});
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const arr=(v:unknown)=>Array.isArray(v)?v.map(obj):[];
function check(r:Reply){if(r.status===401||obj(r.data).error==="invalid_grant")throw new CalendarError("authorization");if(r.status>=400&&r.status<500&&r.status!==429)throw new CalendarError("rejected");if(r.status<200||r.status>=300)throw new CalendarError("unavailable");return obj(r.data);}
async function token(p:CalendarProvider,form:Record<string,string>,previous?:CalendarSecret,http=calendarHttp){
 const d=check(await http(new URL(p==="google"?"https://oauth2.googleapis.com/token":ms+"/token"),"POST",{"Content-Type":"application/x-www-form-urlencoded"},new URLSearchParams({...credentials(p),...form}).toString()));
 const access=d.access_token,refresh=d.refresh_token??previous?.refresh,expires=Number(d.expires_in);if(typeof access!=="string"||!access||typeof refresh!=="string"||!refresh||!Number.isFinite(expires)||expires<=0)throw new CalendarError("rejected");return {access,refresh,expires:Date.now()+expires*1000};
}
export const exchangeCalendar=(p:CalendarProvider,origin:string,code:string,verifier:string,http=calendarHttp)=>token(p,{grant_type:"authorization_code",code,code_verifier:verifier,redirect_uri:callback(p,origin)},undefined,http);
export const refreshCalendar=(p:CalendarProvider,old:CalendarSecret,http=calendarHttp)=>token(p,{grant_type:"refresh_token",refresh_token:old.refresh,...(p==="microsoft"?{scope:scopes.microsoft}:{})},old,http);
export async function revokeCalendar(p:CalendarProvider,s:CalendarSecret,http=calendarHttp){if(p==="microsoft")return;const r=await http(new URL("https://oauth2.googleapis.com/revoke"),"POST",{"Content-Type":"application/x-www-form-urlencoded"},new URLSearchParams({token:s.refresh}).toString());if(r.status!==400)check(r);}
const segment=encodeURIComponent,ownId=(id:string)=>id.replaceAll("-",""),extension="String {ef82a007-5a53-4ce8-8290-482e32ed9a76} Name LifetimeBookingId";
const events=(p:CalendarProvider,id:string)=>p==="google"?google+"/calendars/"+segment(id)+"/events":graph+"/me/calendars/"+segment(id)+"/events";
function dateTime(v:unknown){const d=obj(v);if(typeof d.dateTime!=="string"||d.timeZone!==undefined&&d.timeZone!=="UTC"&&!/Z$|[+-]\d\d:\d\d$/.test(d.dateTime))throw new CalendarError("unavailable");const s=/Z$|[+-]\d\d:\d\d$/.test(d.dateTime)?d.dateTime:d.dateTime+"Z";if(!Number.isFinite(Date.parse(s)))throw new CalendarError("unavailable");return new Date(s).toISOString();}
export type ProviderEvent=TimeInterval&{id:string};
export function calendarClient(p:CalendarProvider,secret:CalendarSecret,http=calendarHttp){
 const headers={Authorization:"Bearer "+secret.access,"Content-Type":"application/json",Prefer:'outlook.timezone="UTC", IdType="ImmutableId"'};
 const request=(u:URL,m="GET",d?:unknown,t?:number)=>http(u,m,headers,d===undefined?undefined:JSON.stringify(d),t);
 async function graphPages(u:URL){const start=Date.now(),all:Record<string,unknown>[]=[];let next:URL|null=u;
  for(let i=0;next&&i<20;i++){if(next.origin!=="https://graph.microsoft.com"||!next.pathname.startsWith("/v1.0/me/"))throw new CalendarError("unavailable");const remain=4000-(Date.now()-start);if(remain<=0)throw new CalendarError("unavailable");const d=check(await request(next,"GET",undefined,remain));if(!Array.isArray(d.value))throw new CalendarError("unavailable");all.push(...arr(d.value));next=typeof d["@odata.nextLink"]==="string"?new URL(d["@odata.nextLink"]):null;}
  if(next)throw new CalendarError("unavailable");return all;
 }
 return {
  async calendars():Promise<CalendarChoice[]>{
   if(p==="microsoft"){const u=new URL(graph+"/me/calendars");u.searchParams.set("$select","id,name,canEdit");return(await graphPages(u)).filter(x=>x.canEdit===true&&typeof x.id==="string"&&typeof x.name==="string").map(x=>({id:String(x.id),name:String(x.name)}));}
   const result:CalendarChoice[]=[];let cursor="";const start=Date.now();
   for(let i=0;i<20;i++){const remaining=4000-(Date.now()-start);if(remaining<=0)throw new CalendarError("unavailable");const u=new URL(google+"/users/me/calendarList");u.search=new URLSearchParams({minAccessRole:"owner",fields:"items(id,summary,timeZone,accessRole),nextPageToken",maxResults:"250",...(cursor?{pageToken:cursor}:{})}).toString();const d=check(await request(u,"GET",undefined,remaining));for(const x of arr(d.items))if(x.accessRole==="owner"&&typeof x.id==="string"&&typeof x.summary==="string")result.push({id:x.id,name:x.summary,timeZone:typeof x.timeZone==="string"?x.timeZone:undefined});if(typeof d.nextPageToken!=="string")return result;cursor=d.nextPageToken;}throw new CalendarError("unavailable");
  },
  async busy(id:string,start:string,end:string):Promise<TimeInterval[]>{
   if(p==="google"){const d=check(await request(new URL(google+"/freeBusy"),"POST",{timeMin:start,timeMax:end,items:[{id}]})),entry=obj(obj(d.calendars)[id]);if(arr(entry.errors).length||!Array.isArray(entry.busy))throw new CalendarError("unavailable");return arr(entry.busy).map(x=>{if(typeof x.start!=="string"||typeof x.end!=="string"||!Number.isFinite(Date.parse(x.start))||!Number.isFinite(Date.parse(x.end)))throw new CalendarError("unavailable");return {start:x.start,end:x.end};});}
   const u=new URL(graph+"/me/calendars/"+segment(id)+"/calendarView");u.search=new URLSearchParams({startDateTime:start,endDateTime:end,"$select":"start,end,showAs","$top":"1000"}).toString();return(await graphPages(u)).filter(x=>x.showAs!=="free").map(x=>({start:dateTime(x.start),end:dateTime(x.end)}));
  },
  async create(id:string,bookingId:string,title:string,start:string,end:string){
   const u=new URL(events(p,id));u.search=p==="google"?"sendUpdates=none&fields=id":"$select=id";
   const d=check(await request(u,"POST",p==="google"?{id:ownId(bookingId),summary:title,start:{dateTime:start},end:{dateTime:end}}:{subject:title,start:{dateTime:start.slice(0,-1),timeZone:"UTC"},end:{dateTime:end.slice(0,-1),timeZone:"UTC"},showAs:"busy",transactionId:bookingId,singleValueExtendedProperties:[{id:extension,value:bookingId}]},10000));if(typeof d.id!=="string"||!d.id)throw new CalendarError("unavailable");return d.id;
  },
  async find(id:string,bookingId:string,eventId?:string|null):Promise<ProviderEvent|null>{
   if(p==="google"||eventId){const u=new URL(events(p,id)+"/"+segment(eventId||ownId(bookingId)));u.search=p==="google"?"fields=id,start,end,status":"$select=id,start,end";const r=await request(u);if(r.status===404||r.status===410)return null;const d=check(r);if(d.status==="cancelled")return null;if(typeof d.id!=="string")throw new CalendarError("unavailable");return {id:d.id,start:dateTime(d.start),end:dateTime(d.end)};}
   const u=new URL(events(p,id));u.search=new URLSearchParams({"$select":"id,start,end","$filter":`singleValueExtendedProperties/Any(ep: ep/id eq '${extension}' and ep/value eq '${bookingId}')`}).toString();const rows=await graphPages(u);if(!rows.length)return null;if(rows.length!==1||typeof rows[0].id!=="string")throw new CalendarError("unavailable");return {id:rows[0].id,start:dateTime(rows[0].start),end:dateTime(rows[0].end)};
  },
  async remove(id:string,eventId:string){const u=new URL(events(p,id)+"/"+segment(eventId));if(p==="google")u.search="sendUpdates=none";const r=await request(u,"DELETE",undefined,10000);if(r.status!==404&&r.status!==410)check(r);}
 };
}
export type CalendarClient=ReturnType<typeof calendarClient>;
