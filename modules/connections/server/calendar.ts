import "server-only";
import {randomUUID} from "node:crypto";
import {serviceSupabase} from "@/modules/core/server";
import {hasPermission,type AccountContext} from "@/modules/workspaces/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {getUserEmails,getUserLanguage} from "@/modules/auth/server";
import {sendEmail} from "@/modules/notifications/server";
import {emailDocument,html,paragraph} from "@/modules/notifications";
import copy from "@/messages/booking";
import {connectionKey,encryptSecret,decryptSecret} from "../domain/crypto.ts";
import {parseCalendarSettings,calendarProviders,type CalendarProvider,type CalendarSummary} from "../domain/calendar.ts";
import {calendarEnabled,calendarAuthorization,exchangeCalendar,refreshCalendar,revokeCalendar,calendarClient,CalendarError,type CalendarSecret,type CalendarClient} from "./calendar-api.ts";
import {hash,randomState,siteOrigin} from "./crm-oauth.ts";
const db=serviceSupabase,key=()=>connectionKey(process.env.CONNECTIONS_KEY);
const configured=()=>calendarProviders.filter(p=>key()&&calendarEnabled(p));
export const enabledCalendars=(accountId:string)=>process.env.CALENDAR_PUBLIC==="on"||process.env.CALENDAR_TESTER_ACCOUNT_IDS?.split(",").map(x=>x.trim()).includes(accountId)?configured():[];
async function allowed(a:AccountContext){return hasPermission(a,"connections.manage")&&can(await getEntitlements(a.accountId),"connections");}
type Row=Omit<CalendarSummary,"status"|"settings">&{account_id:string;status:"on"|"broken"|"disconnected";settings:unknown;secret:string};
const fields="id,account_id,provider,status,settings,secret";
async function rowFor(accountId:string){const {data,error}=await db().from("calendar_connections").select(fields).eq("account_id",accountId).neq("status","disconnected").maybeSingle<Row>();if(error)throw new CalendarError("unavailable");return data;}
export async function calendarSummary(accountId:string):Promise<CalendarSummary|null>{if(!enabledCalendars(accountId).length)return null;const r=await rowFor(accountId);return r&&r.status!=="disconnected"&&enabledCalendars(accountId).includes(r.provider)?{id:r.id,provider:r.provider,status:r.status,settings:parseCalendarSettings(r.settings)}:null;}
export async function beginCalendar(a:AccountContext,p:CalendarProvider){
 if(!enabledCalendars(a.accountId).includes(p)||!await allowed(a))return null;
 const existing=await rowFor(a.accountId);if(existing&&(existing.status!=="broken"||existing.provider!==p))return null;
 const state=randomState(),cookie=randomState(),verifier=randomState(),h=hash(state);
 await db().from("calendar_oauth_states").delete().lt("expires_at",new Date().toISOString());
 const {error}=await db().from("calendar_oauth_states").insert({state_hash:h,cookie_hash:hash(cookie),verifier:encryptSecret(key()!,h,verifier),user_id:a.userId,account_id:a.accountId,provider:p});
 return error?null:{url:calendarAuthorization(p,siteOrigin(),state,verifier),cookie};
}
async function lease<T>(id:string,fn:(lock:string)=>Promise<T>){const lock=randomUUID(),{data}=await db().rpc("lock_calendar",{p_id:id,p_token:lock});if(!data)throw new CalendarError("unavailable");try{return await fn(lock);}finally{await db().rpc("unlock_calendar",{p_id:id,p_token:lock});}}
export async function completeCalendar(a:AccountContext,p:CalendarProvider,params:URLSearchParams,cookie:string|undefined){
 if(!enabledCalendars(a.accountId).includes(p)||!await allowed(a))return "denied";
 const state=params.get("state");if(!state||!cookie||state.length!==43||cookie.length!==43)return "expired";const h=hash(state);
 const {data}=await db().from("calendar_oauth_states").delete().eq("state_hash",h).eq("cookie_hash",hash(cookie)).eq("user_id",a.userId).eq("account_id",a.accountId).eq("provider",p).gt("expires_at",new Date().toISOString()).select("verifier").maybeSingle<{verifier:string}>();
 if(!data)return "expired";const code=params.get("code");if(!code||params.has("error"))return "denied";
 const existing=await rowFor(a.accountId);if(existing&&(existing.status!=="broken"||existing.provider!==p))return "denied";
 const secret=await exchangeCalendar(p,siteOrigin(),code,decryptSecret(key()!,h,data.verifier)),choices=await calendarClient(p,secret).calendars(),id=existing?.id??randomUUID(),encrypted=encryptSecret(key()!,id,JSON.stringify(secret));
 let saved=false;
 if(existing)saved=await lease(id,async lock=>{const s=parseCalendarSettings(existing.settings);if(s&&!choices.some(c=>c.id===s.calendarId))return false;const {data}=await db().from("calendar_connections").update({secret:encrypted,status:"on",notice_at:null}).eq("id",id).eq("status","broken").eq("lock_token",lock).select("id").maybeSingle();return !!data;});
 else{const {error}=await db().from("calendar_connections").insert({id,account_id:a.accountId,provider:p,secret:encrypted});saved=!error;}return saved?"connected":"denied";
}
async function broken(r:Row,lock:string){
 const {data}=await db().from("calendar_connections").update({status:"broken",notice_at:new Date().toISOString()}).eq("id",r.id).eq("lock_token",lock).eq("status","on").select("id").maybeSingle();if(!data)return;
 const [emails,lang]=await Promise.all([getUserEmails([r.account_id]),getUserLanguage(r.account_id)]),to=emails.get(r.account_id);if(!to)return;const t=(await copy.load(lang)).mailOwner;
 await sendEmail({to,subject:t.brokenSubject,text:t.brokenText,html:emailDocument({title:t.brokenSubject,preheader:t.brokenText,brand:"Lifetime QR Code",lang,body:html(paragraph(t.brokenText)),footer:html("Lifetime QR Code")}),idempotencyKey:"calendar-broken-"+r.id+"-"+new Date().toISOString().slice(0,10)});
}
export async function withCalendarClient<T>(id:string,accountId:string,fn:(client:CalendarClient,summary:CalendarSummary,lock:string)=>Promise<T>){
 if(!key())throw new CalendarError("unavailable");
 return lease(id,async lock=>{const {data:r}=await db().from("calendar_connections").select(fields).eq("id",id).eq("account_id",accountId).eq("lock_token",lock).eq("status","on").maybeSingle<Row>();if(!r||!configured().includes(r.provider))throw new CalendarError("unavailable");
  try{let secret=JSON.parse(decryptSecret(key()!,id,r.secret)) as CalendarSecret;if(secret.expires<Date.now()+60000){secret=await refreshCalendar(r.provider,secret);const {data}=await db().from("calendar_connections").update({secret:encryptSecret(key()!,id,JSON.stringify(secret))}).eq("id",id).eq("lock_token",lock).select("id").maybeSingle();if(!data)throw new CalendarError("unavailable");}
   return await fn(calendarClient(r.provider,secret),{id,provider:r.provider,status:"on",settings:parseCalendarSettings(r.settings)},lock);
  }catch(e){if(e instanceof CalendarError&&e.reason==="authorization")await broken(r,lock).catch(()=>{});throw e;}
 });
}
export async function calendarChoices(a:AccountContext){if(!await allowed(a))return [];const s=await calendarSummary(a.accountId);return s?.status==="on"?withCalendarClient(s.id,a.accountId,c=>c.calendars()):[];}
export async function saveCalendarSettings(a:AccountContext,raw:unknown){if(!await allowed(a))return false;const s=await calendarSummary(a.accountId),settings=parseCalendarSettings(raw);if(!s||!settings)return false;return withCalendarClient(s.id,a.accountId,async(c,_current,lock)=>{if(!(await c.calendars()).some(x=>x.id===settings.calendarId))return false;const {data}=await db().from("calendar_connections").update({settings}).eq("id",s.id).eq("lock_token",lock).select("id").maybeSingle();return !!data;});}
export async function disconnectCalendar(a:AccountContext){
 if(!hasPermission(a,"connections.manage"))return false;const r=await rowFor(a.accountId);if(!r||!key())return false;
 return lease(r.id,async lock=>{const {data:fresh}=await db().from("calendar_connections").select(fields).eq("id",r.id).eq("lock_token",lock).maybeSingle<Row>();if(!fresh)return false;const {data:clear}=await db().rpc("calendar_can_disconnect",{p_id:r.id,p_lock:lock});if(!clear)return false;if(fresh.status==="on")await revokeCalendar(fresh.provider,JSON.parse(decryptSecret(key()!,fresh.id,fresh.secret)) as CalendarSecret);const {data}=await db().from("calendar_connections").update({status:"disconnected",secret:null,settings:null}).eq("id",r.id).eq("lock_token",lock).select("id").maybeSingle();return !!data;});
}
