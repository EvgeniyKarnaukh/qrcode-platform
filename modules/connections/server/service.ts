import "server-only";
import {randomBytes,randomUUID} from "node:crypto";
import {serviceSupabase} from "@/modules/core/server";
import {hasPermission,type AccountContext} from "@/modules/workspaces/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {getCodeById} from "@/modules/codes/server";
import {getUserEmails,getUserLanguage} from "@/modules/auth/server";
import {button,emailDocument,heading,html,paragraph,plainText} from "@/modules/notifications";
import {sendEmail} from "@/modules/notifications/server";
import {format,href} from "@/modules/i18n";
import copy from "@/messages/connections";
import type {ConnectionSummary} from "../index.ts";
import {connectionKey,encryptSecret,decryptSecret} from "../domain/crypto.ts";
import {nextAttempt,type RequestEventData} from "../domain/delivery.ts";
import {allowedWebhook,send,type Secret} from "./webhook.ts";
import {crmNames,crmTestName,isCrmService,isOAuthService,type CrmResult} from "../domain/crm.ts";
import {crmEnabled,refresh,revoke,type OAuthSecret,type SalesforceSecret} from "./crm-oauth.ts";
import {sendCrm} from "./crm-deliver.ts";
import {CrmError} from "./crm-http.ts";
import {withCrmLock} from "./crm-lock.ts";

const key=()=>connectionKey(process.env.CONNECTIONS_KEY);
export const connectionsEnabled=()=>!!key();
const uuid=(v:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
const db=serviceSupabase;
const summary="id,name,service,status,last_ok_at";
type Connection=ConnectionSummary&{account_id:string;secret:string;service:string};
type Delivery={request_id:string;connection_id:string;slug:string|null;status:"waiting"|"sent"|"failed";attempts:number;next_at:string};
async function entitled(accountId:string){return can(await getEntitlements(accountId),"connections");}
export const connectionNav=(account:AccountContext)=>connectionsEnabled()&&hasPermission(account,"connections.manage");
async function manage(account:AccountContext){return connectionNav(account)&&await entitled(account.accountId);}
async function owned(account:AccountContext,id:string){
 if(!uuid(id)||!await manage(account))return null;
 const {data}=await db().from("connections").select(summary+",account_id,secret").eq("account_id",account.accountId).eq("id",id).maybeSingle<Connection>();
 return data;
}
function decrypt(c:Connection):Secret{return JSON.parse(decryptSecret(key()!,c.id,c.secret)) as Secret;}
export async function listConnections(account:AccountContext){
 if(!await manage(account))return [];
 const {data,error}=await db().from("connections").select(summary).eq("account_id",account.accountId).order("created_at").returns<ConnectionSummary[]>();
 if(error)throw new Error("Connections unavailable");
 return (data??[]).filter(c=>c.service==="webhook"||isCrmService(c.service)&&crmEnabled(c.service)).map(c=>({...c,status:c.status==="paused"?"on" as const:c.status}));
}
export async function createConnection(account:AccountContext,url:string){
 if(!await manage(account)||typeof url!=="string"||!await allowedWebhook(url))return null;
 const id=randomUUID(),secret=encryptSecret(key()!,id,JSON.stringify({url:new URL(url.trim()).toString(),signing:"whsec_"+randomBytes(24).toString("base64url")}));
 const {data,error}=await db().rpc("save_connection",{p_account:account.accountId,p_user:account.userId,p_id:id,p_secret:secret,p_name:"webhook"});
 return !error&&data?id:null;
}
export async function replaceConnection(account:AccountContext,id:string,url:string){
 const c=await owned(account,id);if(!c||c.service!=="webhook"||typeof url!=="string"||!await allowedWebhook(url))return false;
 const signing=decrypt(c).signing;
 const secret=encryptSecret(key()!,id,JSON.stringify({url:new URL(url.trim()).toString(),signing}));
 // Keep broken until a successful test; do not send visitor data to a new endpoint before it has been tested.
 const {error}=await db().from("connections").update({secret,status:"broken",last_error:null}).eq("account_id",account.accountId).eq("id",id).eq("secret",c.secret);
 return !error;
}
export async function deleteConnection(account:AccountContext,id:string){
 const c=await owned(account,id);if(!c)return false;
 if(isCrmService(c.service)){
  return await withCrmLock(id,async lock=>{
   const fresh=await owned(account,id);if(!fresh||!isCrmService(fresh.service))return false;
   try{await revoke(fresh.service,readCrm(fresh));}catch{return false;}
   const {data}=await db().from("connections").delete().eq("account_id",account.accountId).eq("id",id).eq("config->>lock",lock).select("id").maybeSingle();
   return !!data;
  })??false;
 }
 const {error}=await db().from("connections").delete().eq("account_id",account.accountId).eq("id",id);
 return !error;
}
export async function revealConnection(account:AccountContext,id:string){
 const c=await owned(account,id);return c?.service==="webhook"?decrypt(c).signing:null;
}
function readCrm(c:Connection):OAuthSecret|SalesforceSecret{return JSON.parse(decryptSecret(key()!,c.id,c.secret)) as OAuthSecret|SalesforceSecret;}
async function crmSend(c:Connection,r:RequestEventData,lock:string):Promise<CrmResult>{
 if(!isCrmService(c.service)||!crmEnabled(c.service))return "retry";
 try{
  let secret=readCrm(c);
  if(isOAuthService(c.service)&&"refresh" in secret&&secret.expires<=Date.now()+60000){
   secret=await refresh(c.service,secret);
   const encrypted=encryptSecret(key()!,c.id,JSON.stringify(secret));
   const {data}=await db().from("connections").update({secret:encrypted}).eq("id",c.id).eq("config->>lock",lock).eq("secret",c.secret).select("id").maybeSingle();
   if(!data)return "retry";
  }
  return await sendCrm(c.service,r,secret);
 }catch(error){return error instanceof CrmError&&error.reason==="authorization"?"broken":"retry";}
}
export async function testConnection(account:AccountContext,id:string){
 const c=await owned(account,id);if(!c)return false;
 const r:RequestEventData={id:randomUUID(),created_at:new Date().toISOString(),page_name:"Example",code_name:"Example",slug:"EXAMPLE",name:c.service==="webhook"?"Test":crmTestName,contact:c.service==="webhook"?"test@example.com":"test-"+randomUUID()+"@example.com",contact_kind:"email",message:"Test",preferred_date:null};
 const test=async(fresh:Connection,lock?:string)=>{
  const result=fresh.service==="webhook"?await send(r,decrypt(fresh)):lock?await crmSend(fresh,r,lock):"retry";
  if(result==="sent"){
   await db().from("connections").update({status:"on",last_ok_at:new Date().toISOString(),last_error:null}).eq("id",id).eq("account_id",account.accountId);return true;
  }
  if(result==="broken"){
   await db().from("connections").update({status:"broken",last_error:"authorization"}).eq("id",id).eq("account_id",account.accountId);
   if(fresh.service!=="webhook")await notify(fresh).catch(()=>undefined);
  }
  return false;
 };
 if(c.service==="webhook")return test(c);
 return await withCrmLock(id,async lock=>{const fresh=await owned(account,id);return fresh?test(fresh,lock):false;})??false;
}
async function notify(c:Connection){
 const {data}=await db().rpc("reserve_connection_notice",{p_id:c.id});
 if(!data)return;
 const [emails,lang]=await Promise.all([getUserEmails([c.account_id]),getUserLanguage(c.account_id)]);
 const to=emails.get(c.account_id);if(!to)return;
 const t=await copy.load(lang),subject=format(t.mail.subject,{service:isCrmService(c.service)?crmNames[c.service]:t.hook.title});
 const url=(process.env.SITE_URL??"https://lifetimeqrcode.com")+href(lang,"/dashboard/connections");
 await sendEmail({to,subject,html:emailDocument({title:subject,preheader:t.mail.text,brand:"Lifetime QR Code",lang,body:html(heading(subject),paragraph(t.mail.text),button(t.mail.button,url)),footer:html("Lifetime QR Code")}),text:plainText([subject,t.mail.text,url]),tags:{kind:"connection-failed"},idempotencyKey:"connection-"+c.id+"-"+new Date().toISOString().slice(0,10)});
}
async function deliverOne(d:Delivery){
 const {data:c}=await db().from("connections").select(summary+",account_id,secret").eq("id",d.connection_id).maybeSingle<Connection>();
 if(!c||!key()||c.status==="broken")return;
 if(isCrmService(c.service)){
  if(!crmEnabled(c.service))return;
  await withCrmLock(c.id,async lock=>{
   const {data:fresh}=await db().from("connections").select(summary+",account_id,secret").eq("id",c.id).maybeSingle<Connection>();
   if(fresh&&fresh.status!=="broken")await deliverClaimed(d,fresh,lock);
  });return;
 }
 if(c.service==="webhook")await deliverClaimed(d,c);
}
async function deliverClaimed(d:Delivery,c:Connection,lock?:string){
 if(!await entitled(c.account_id)){
  await db().from("connections").update({status:"paused"}).eq("id",c.id).eq("status","on");
  await db().from("page_connection_deliveries").update({next_at:new Date(Date.now()+600000).toISOString()}).eq("request_id",d.request_id).eq("connection_id",c.id).eq("status","waiting");return;
 }
 if(c.status==="paused")await db().from("connections").update({status:"on"}).eq("id",c.id).eq("status","paused");
 const {data:attempt}=await db().rpc("claim_connection_delivery",{p_request:d.request_id,p_connection:c.id});
 if(typeof attempt!=="number")return;
 const {data:r}=await db().from("page_requests").select("id,created_at,page_name,code_name,name,contact,contact_kind,message,preferred_date").eq("id",d.request_id).eq("account_id",c.account_id).maybeSingle<Omit<RequestEventData,"slug">>();
 let result:CrmResult="retry";
 try{if(r)result=c.service==="webhook"?await send({...r,slug:d.slug},decrypt(c)):lock?await crmSend(c,{...r,slug:d.slug},lock):"retry";}catch{/* retry silently */}
 const next=nextAttempt(attempt,new Date());
 const status=result==="sent"?"sent":result==="rejected"||next===null?"failed":"waiting";
 const error=result==="sent"?null:result==="broken"?"authorization":result==="rejected"?"rejected":"delivery";
 await db().from("page_connection_deliveries").update({status,next_at:next??new Date().toISOString(),error}).eq("request_id",d.request_id).eq("connection_id",c.id).eq("attempts",attempt);
 if(result==="sent")await db().from("connections").update({last_ok_at:new Date().toISOString(),last_error:null}).eq("id",c.id);
 else{
  await db().from("connections").update({last_error:error,...(result==="broken"?{status:"broken"}:{})}).eq("id",c.id);
  if(result==="broken"||status==="failed")await notify(c);
 }
}
export async function deliverConnections(requestId?:string){
 if(!connectionsEnabled()||process.env.PAGE_FORMS!=="on")return;
 const enabledServices=["webhook",...Object.keys(crmNames).filter(s=>isCrmService(s)&&crmEnabled(s))];
 if(!requestId){
  const active=await db().from("connections").select("id,account_id,status").in("status",["on","paused"]).order("id").limit(500).returns<{id:string;account_id:string;status:string}[]>();
  const accounts=new Map<string,Promise<boolean>>();
  for(let i=0;i<(active.data?.length??0);i+=8)await Promise.allSettled(active.data!.slice(i,i+8).map(async c=>{
   if(!accounts.has(c.account_id))accounts.set(c.account_id,entitled(c.account_id));
   const status=await accounts.get(c.account_id)?"on":"paused";
   if(status!==c.status)await db().from("connections").update({status}).eq("id",c.id).eq("status",c.status);
  }));
  const exhausted=await db().from("page_connection_deliveries").update({status:"failed",error:"delivery"}).eq("status","waiting").gte("attempts",5).lte("next_at",new Date().toISOString()).select("connection_id");
  for(const row of exhausted.data??[]){
   const {data:c}=await db().from("connections").select(summary+",account_id,secret").eq("id",row.connection_id).maybeSingle<Connection>();
   if(c)await notify(c).catch(()=>undefined);
  }
 }
 let q=db().from("page_connection_deliveries").select("request_id,connection_id,slug,status,attempts,next_at,connections!inner(status,service)").in("connections.service",enabledServices).eq("status","waiting").neq("connections.status","broken").lte("next_at",new Date().toISOString()).lt("attempts",5).order("next_at").limit(24);
 if(requestId)q=q.eq("request_id",requestId);
 const {data}=await q.returns<Delivery[]>();
 for(let i=0;i<(data?.length??0);i+=6)await Promise.allSettled(data!.slice(i,i+6).map(deliverOne));
}
export async function requestDeliveries(account:AccountContext,requestId:string){
 if(!connectionsEnabled()||!hasPermission(account,"requests.manage")||!uuid(requestId))return [];
 const {data}=await db().from("page_connection_deliveries").select("connection_id,status,error,connections!inner(account_id,name,service)").eq("request_id",requestId).eq("connections.account_id",account.accountId).returns<{connection_id:string;status:Delivery["status"];error:string|null;connections:{name:string;service:string}}[]>();
 return data??[];
}
export async function resendConnections(account:AccountContext,requestId:string){
 if(!connectionsEnabled()||!hasPermission(account,"requests.manage")||!uuid(requestId)||!await entitled(account.accountId))return false;
 const {data:r}=await db().from("page_requests").select("id,maybe_spam,code_id").eq("account_id",account.accountId).eq("id",requestId).maybeSingle<{id:string;maybe_spam:boolean;code_id:string|null}>();
 if(!r)return false;
 if(r.maybe_spam){
  const {data:cs}=await db().from("connections").select("id").eq("account_id",account.accountId).neq("status","broken");
  // No visitor data included in queue metadata; slug is optional if original code was deleted.
  const code=r.code_id?await getCodeById(r.code_id):null;
  if(cs?.length)await db().from("page_connection_deliveries").upsert(cs.map(c=>({request_id:requestId,connection_id:c.id,slug:code?.slug??null})),{onConflict:"request_id,connection_id",ignoreDuplicates:true});
 }
 await db().from("page_connection_deliveries").update({status:"waiting",attempts:0,next_at:new Date().toISOString(),error:null}).eq("request_id",requestId).eq("status","failed");
 await deliverConnections(requestId);return true;
}
