import "server-only";
import {serviceSupabase} from "@/modules/core/server";
import {hasPermission,type AccountContext} from "@/modules/workspaces/server";
import {can} from "@/modules/entitlements";
import {getEntitlements} from "@/modules/entitlements/server";
import {listCodesForOwner} from "@/modules/codes/server";
import {getUserLanguage} from "@/modules/auth/server";
import {button,emailDocument,heading,html,paragraph,plainText,rows} from "@/modules/notifications";
import {sendEmail} from "@/modules/notifications/server";
import {format,href,plural} from "@/modules/i18n";
import copy from "@/messages/requests";
import {requestSubject,retentionCutoffs,type PageRequest,type RequestFilter} from "../domain/requests.ts";
import {pageFormsEnabled,recipientFor,sendFormConfirmation} from "./forms.ts";
import {pageOrigin} from "./repository.ts";
const columns="id,code_id,page_name,code_name,name,contact,contact_kind,message,preferred_date,lang,status,maybe_spam,created_at,expires_at";
function scoped(account:AccountContext){
 if(!hasPermission(account,"requests.manage"))throw new Error("Denied");
 return serviceSupabase().from("page_requests");
}
export async function requestNav(account:AccountContext){
 if(!hasPermission(account,"requests.manage"))return {visible:false,newCount:0};
 const [entitlements,total,fresh,bookings]=await Promise.all([getEntitlements(account.accountId),scoped(account).select("id",{count:"exact",head:true}).eq("account_id",account.accountId),scoped(account).select("id",{count:"exact",head:true}).eq("account_id",account.accountId).eq("status","new"),serviceSupabase().from("page_bookings").select("id",{count:"exact",head:true}).eq("account_id",account.accountId).not("event_id","is",null)]);
 return {visible:(pageFormsEnabled()&&can(entitlements,"page_form"))||(total.count??0)>0||(bookings.count??0)>0,newCount:fresh.count??0};
}
export async function listRequests(account:AccountContext,filter:RequestFilter,offset=0,limit=50){
 let query=scoped(account).select(columns,{count:"exact"}).eq("account_id",account.accountId).gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).order("id").range(offset,offset+limit-1);
 if(filter!=="all")query=query.eq("status",filter);
 const {data,error,count}=await query.returns<PageRequest[]>();
 if(error)throw new Error("Requests unavailable");
 return {rows:data??[],count:count??0};
}
export async function exportRequests(account:AccountContext,filter:RequestFilter="all"){
 const result:PageRequest[]=[];
 for(let offset=0;;offset+=500){const batch=await listRequests(account,filter,offset,500);result.push(...batch.rows);if(batch.rows.length<500) return result;}
}
export async function readRequest(account:AccountContext,id:string){
 const {data,error}=await scoped(account).select(columns).eq("account_id",account.accountId).eq("id",id).gt("expires_at",new Date().toISOString()).maybeSingle<PageRequest>();
 if(error)throw new Error("Request unavailable");return data;
}
export async function changeRequest(account:AccountContext,id:string,status:"open"|"done"|"delete",onlyNew=false){
 const db=scoped(account);
 const query=status==="delete"?db.delete():db.update({status});
 let q=query.eq("account_id",account.accountId).eq("id",id);
 if(onlyNew)q=q.eq("status","new");
 const {error}=await q;if(error)throw new Error("Request update failed");
}
export async function firstEditablePage(account:AccountContext){
 if(!hasPermission(account,"codes.edit"))return null;
 const codes=await listCodesForOwner(account.accountId);
 return codes.find(c=>c.contentType==="page"&&["active","archived"].includes(c.status))?.id??null;
}
type QueueRow={request_id:string;attempts:number;recipient:string|null;status:string};
const backoff=[10,60,360,1440];
export async function deliverRequest(id:string){
 const db=serviceSupabase();
 const {data:claim}=await db.rpc("claim_page_delivery",{p_request:id});
 if(!claim)return;
 const [{data:r},{data:q}]=await Promise.all([db.from("page_requests").select(columns+",account_id").eq("id",id).maybeSingle<PageRequest&{account_id:string}>(),db.from("page_deliveries").select("*").eq("request_id",id).single<QueueRow>()]);
 if(!r||!q)return;
 let attempt=q.attempts;
 try{
  const recipient=await recipientFor(r.account_id,r.code_id);
  if(!recipient)throw new Error("recipient unavailable");
  const lang=await getUserLanguage(r.account_id),t=await copy.load(lang),url=pageOrigin()+href(lang,"/dashboard/requests/"+id);
  const {data:slot}=await db.rpc("reserve_page_email_slot",{p_account:r.account_id,p_summary:false});
  if(!slot){
   const {data:summary}=await db.rpc("reserve_page_email_slot",{p_account:r.account_id,p_summary:true});
   if(summary){
    const waiting=await db.from("page_deliveries").select("request_id,page_requests!inner(account_id)",{count:"exact",head:true}).eq("page_requests.account_id",r.account_id).in("status",["waiting","sending"]);
    const subject=plural(lang,waiting.count??1,t.email.moreSubject);
    const result=await sendEmail({to:await recipientFor(r.account_id,null),subject,html:emailDocument({title:subject,preheader:t.email.moreText,brand:"Lifetime QR Code",lang,body:html(heading(subject),paragraph(t.email.moreText),button(t.title,pageOrigin()+href(lang,"/dashboard/requests"))),footer:html("Lifetime QR Code")}),text:plainText([subject,t.email.moreText]),tags:{kind:"page-summary"},idempotencyKey:"page-summary-"+r.account_id+"-"+new Date().toISOString().slice(0,13)});
    if(result.state!=="sent")throw new Error("Summary not sent");
   }
   await db.from("page_deliveries").update({status:"waiting",attempts:Math.max(0,attempt-1),next_at:new Date(Date.now()+3600000).toISOString()}).eq("request_id",id);
   return;
  }
  await db.from("page_deliveries").update({recipient}).eq("request_id",id);
  const subject=requestSubject(t.email.subject,r.name),reply=r.contact_kind==="email"?format(t.email.replyHint,{name:r.name}):"";
  const body=html(heading(subject),rows([{label:t.column.page,value:r.page_name},{label:t.column.name,value:r.name},{label:t.column.contact,value:r.contact},{label:t.column.date,value:r.preferred_date??""}]),paragraph(r.message),button(t.email.open,url),reply&&paragraph(reply));
  const result=await sendEmail({to:recipient,replyTo:r.contact_kind==="email"?r.contact:undefined,subject,html:emailDocument({title:subject,preheader:subject,brand:"Lifetime QR Code",lang,body,footer:html("Lifetime QR Code")}),text:plainText([subject,r.page_name,r.name,r.contact,r.message,r.preferred_date,url,reply]),tags:{kind:"page-request"},idempotencyKey:"page-request-"+id});
  if(result.state!=="sent")throw new Error("Mail unavailable");
  await db.from("page_deliveries").update({status:"sent",sent_at:new Date().toISOString(),error:null}).eq("request_id",id);
 }catch{
  attempt=Math.max(1,attempt);
  await db.from("page_deliveries").update({status:attempt>=5?"failed":"waiting",next_at:new Date(Date.now()+(backoff[attempt-1]??1440)*60000).toISOString(),error:"send"}).eq("request_id",id);
 }
}
export async function retryPageDeliveries(){
 const db=serviceSupabase();
 await pruneRetention();
 await db.from("page_deliveries").update({status:"failed",error:"send"}).eq("status","sending").gte("attempts",5).lte("next_at",new Date().toISOString());
 const {data}=await db.from("page_deliveries").select("request_id").in("status",["waiting","sending"]).lt("attempts",5).lte("next_at",new Date().toISOString()).limit(30);
 for(const row of data??[])await deliverRequest(row.request_id);
 const pending=await db.from("page_email_confirmations").select("id").is("sent_at",null).is("confirmed_at",null).gt("expires_at",new Date().toISOString()).limit(10);
 for(const row of pending.data??[])try{await sendFormConfirmation(row.id);}catch{/* retry on next run, idempotency key */}
}
export async function cleanPageRequests(){
 const db=serviceSupabase(),c=retentionCutoffs(new Date());
 const results=await Promise.all([pruneRetention(),db.from("page_email_slots").delete().lt("created_at",c.limitsBefore),db.from("page_email_confirmations").delete().is("confirmed_at",null).lt("expires_at",c.now)]);
 return results.every(r=>r===true||(typeof r==="object"&&!r.error));
}
/** Runs every 10 minutes and nightly, so the promised maximums hold even if one job is late. */
async function pruneRetention(){
 const db=serviceSupabase(),c=retentionCutoffs(new Date());
 const results=await Promise.all([db.from("page_requests").delete().lte("expires_at",c.requestsExpiringBy),db.from("page_request_limits").update({sender:""}).lt("created_at",c.senderBefore).neq("sender",""),db.from("page_request_limits").delete().lt("created_at",c.limitsBefore)]);
 return results.every(r=>!r.error);
}
