import "server-only";
import {serviceSupabase,optionalEnv,requireEnv} from "@/modules/core/server";
import {getCodeBySlug,getCodeById,type Code} from "@/modules/codes/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {getUserEmails,getUserLanguage} from "@/modules/auth/server";
import {getTeam,ownerContext} from "@/modules/workspaces/server";
import {sendEmail} from "@/modules/notifications/server";
import {button,emailDocument,heading,html,paragraph,plainText} from "@/modules/notifications";
import {format,type Locale} from "@/modules/i18n";
import copy from "@/messages/requests";
import {getPage,pageOrigin} from "./repository.ts";
import {defaultForm,parseForm,validateRequest,type RequestFields,type FormSettings,type RequestIssue} from "../domain/requests.ts";
import {makeStamp,verifyStamp,senderHash,confirmationToken,verifyConfirmation} from "../domain/stamp.ts";
import type {PageContent} from "../domain/content.ts";
import {pageFormsEnabled,workingPage} from "./flags.ts";
export {pageFormsEnabled,workingPage} from "./flags.ts";
const key=()=>optionalEnv("DIGEST_SIGNING_SECRET")??"page-forms:"+requireEnv("SUPABASE_SECRET_KEY");
export const formStamp=(slug:string)=>makeStamp(key(),slug);
export async function getFormSettings(codeId:string,accountId:string):Promise<FormSettings|null>{
 const {data,error}=await serviceSupabase().from("page_settings").select("form").eq("code_id",codeId).eq("account_id",accountId).maybeSingle<{form:unknown}>();
 if(error)throw new Error("Page settings unavailable");
 return parseForm(data?.form);
}

export async function publicForm(code:Code){
 if(!pageFormsEnabled()||!workingPage(code))return null;
 const settings=await getFormSettings(code.id,code.ownerId);
 if(!settings?.enabled)return null;
 // A transient entitlement outage must not remove the form; POST always checks again.
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  const allowed=await Promise.race([getEntitlements(code.ownerId).then(e=>can(e,"page_form")).catch(()=>true),new Promise<boolean>(r=>{timer=setTimeout(()=>r(true),1500);})]);
  return allowed?{message:settings.message,date:settings.date,stamp:formStamp(code.slug)}:null;
 }finally{clearTimeout(timer);}
}
export async function ownerEmail(accountId:string){return (await getUserEmails([accountId])).get(accountId)??"";}
export async function editorForm(codeId:string,accountId:string){
 const owner=await ownerEmail(accountId);
 const settings=await getFormSettings(codeId,accountId)??defaultForm(owner);
 return {settings,confirmed:await confirmedAddress(codeId,accountId,settings.sendTo,owner)};
}
async function confirmedAddress(codeId:string,accountId:string,email:string,owner:string){
 if(email.toLowerCase()===owner.toLowerCase())return true;
 const team=await getTeam(ownerContext(accountId,owner));
 if(team.ok&&team.team.members.some(m=>m.state==="joined"&&m.email.toLowerCase()===email.toLowerCase()))return true;
 const {data,error}=await serviceSupabase().from("page_email_confirmations").select("id").eq("code_id",codeId).eq("account_id",accountId).eq("email",email).not("confirmed_at","is",null).maybeSingle();
 if(error)throw new Error("Confirmation read failed");
 return !!data;
}
export async function savePageAndForm(accountId:string,userId:string,id:string,version:string|null,content:PageContent,form:FormSettings|null){
 const {data,error}=await serviceSupabase().rpc("save_page_with_form",{p_account:accountId,p_user:userId,p_code:id,p_version:version,p_content:content,p_form:form});
 if(error)throw new Error("Page save failed");
 return data as string|null;
}
export async function prepareConfirmation(codeId:string,accountId:string,form:FormSettings){
 if(!form.enabled)return null;
 const owner=await ownerEmail(accountId);
 if(await confirmedAddress(codeId,accountId,form.sendTo,owner))return null;
 const {data,error}=await serviceSupabase().rpc("reserve_page_confirmation",{p_account:accountId,p_code:codeId,p_email:form.sendTo});
 if(error)throw new Error("Confirmation unavailable");
 return data as string|null;
}
type ConfirmRow={id:string;account_id:string;code_id:string;email:string;expires_at:string;confirmed_at:string|null;sent_at:string|null};
export async function sendFormConfirmation(id:string){
 const db=serviceSupabase();
 const {data:r}=await db.from("page_email_confirmations").select("*").eq("id",id).is("sent_at",null).gt("expires_at",new Date().toISOString()).maybeSingle<ConfirmRow>();
 if(!r)return false;
 const code=await getCodeById(r.code_id),settings=await getFormSettings(r.code_id,r.account_id);
 if(!workingPage(code)||code.ownerId!==r.account_id||settings?.sendTo!==r.email||!settings.enabled)return false;
 const [page,lang]=await Promise.all([getPage(code.id,code.name??code.slug),getUserLanguage(r.account_id)]);
 const t=await copy.load(lang),subject=format(t.email.confirmSubject,{page:page.name.replace(/[\r\n]/g," ")}).slice(0,100);
 const url=pageOrigin()+"/api/pages/confirm?token="+encodeURIComponent(confirmationToken(key(),id));
 const result=await sendEmail({to:r.email,subject,html:emailDocument({title:subject,preheader:t.email.confirmText,brand:"Lifetime QR Code",lang,body:html(heading(subject),paragraph(t.email.confirmText),button(t.email.confirmButton,url)),footer:html("Lifetime QR Code")}),text:plainText([subject,t.email.confirmText,url]),tags:{kind:"page-confirm"},idempotencyKey:"page-confirm-"+id});
 if(result.state==="sent"){await db.from("page_email_confirmations").update({sent_at:new Date().toISOString()}).eq("id",id);return true;}
 return false;
}
export async function confirmationInfo(token:string){
 const id=verifyConfirmation(key(),token);if(!id)return null;
 const {data:r}=await serviceSupabase().from("page_email_confirmations").select("*").eq("id",id).is("confirmed_at",null).gt("expires_at",new Date().toISOString()).maybeSingle<ConfirmRow>();
 if(!r)return null;
 const code=await getCodeById(r.code_id);
 if(!workingPage(code)||code.ownerId!==r.account_id||(await getFormSettings(r.code_id,r.account_id))?.sendTo!==r.email)return null;
 return {row:r,page:(await getPage(code.id,code.name??code.slug)).name,lang:await getUserLanguage(r.account_id)};
}
export async function confirmAddress(token:string){
 const info=await confirmationInfo(token);if(!info)return null;
 const {data,error}=await serviceSupabase().from("page_email_confirmations").update({confirmed_at:new Date().toISOString()}).eq("id",info.row.id).is("confirmed_at",null).gt("expires_at",new Date().toISOString()).select("id").maybeSingle();
 return !error&&data?info:null;
}
export async function submitRequest(slug:string,raw:RequestFields,stamp:string,trap:string,lang:Locale,ip:string){
 const code=await getCodeBySlug(slug);
 if(!pageFormsEnabled()||!workingPage(code))return null;
 const [settings,content,entitlements]=await Promise.all([getFormSettings(code.id,code.ownerId),getPage(code.id,code.name??slug),getEntitlements(code.ownerId)]);
 if(!settings?.enabled||!can(entitlements,"page_form"))return null;
 const form={message:settings.message,date:settings.date,stamp:formStamp(slug)};
 const validation=validateRequest(raw,settings);
 const result={content,form,fields:validation.fields,issue:null as RequestIssue|null,id:null as string|null};
 if(trap)return result;
 if(!verifyStamp(key(),slug,stamp))return {...result,issue:"tryAgain" as const};
 if(validation.error)return {...result,issue:validation.error};
 const {data,error}=await serviceSupabase().rpc("submit_page_request",{p_account:code.ownerId,p_code:code.id,p_stamp:stamp,p_sender:senderHash(key(),ip),p_previous_sender:senderHash(key(),ip,new Date(Date.now()-86400000)),p_data:{...validation.fields,pageName:content.name,codeName:code.name??slug,contactKind:validation.contactKind,lang,maybeSpam:validation.maybeSpam,settings}});
 if(error||data==="failed")return {...result,issue:"failed" as const};
 if(data==="tooMany")return {...result,issue:"tooMany" as const};
 return {...result,id:data==="duplicate"?null:data as string};
}
export async function recipientFor(accountId:string,codeId:string|null){
 const owner=await ownerEmail(accountId);
 if(!codeId)return owner;
 const code=await getCodeById(codeId);
 if(code?.ownerId!==accountId)return owner;
 const settings=await getFormSettings(codeId,accountId);
 return settings&&await confirmedAddress(codeId,accountId,settings.sendTo,owner)?settings.sendTo:owner;
}
