export interface FormSettings { enabled:boolean; message:boolean; date:boolean; sendTo:string }
export const defaultForm=(email=""):FormSettings=>({enabled:false,message:true,date:false,sendTo:email});
export function emailAddress(value:string):boolean {
 return value.length<=254 && /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/.test(value);
}
export function parseForm(value:unknown):FormSettings|null {
 if(!value||typeof value!=="object")return null;
 const v=value as Record<string,unknown>;
 if(typeof v.enabled!=="boolean"||typeof v.message!=="boolean"||typeof v.date!=="boolean"||typeof v.sendTo!=="string"||!emailAddress(v.sendTo.trim()))return null;
 return {enabled:v.enabled,message:v.message,date:v.date,sendTo:v.sendTo.trim().toLowerCase()};
}
export type RequestFields={name:string;contact:string;message:string;preferredDate:string};
export type RequestIssue="nameMissing"|"contactInvalid"|"tooLong"|"tryAgain"|"tooMany"|"failed";
export const emptyRequest:RequestFields={name:"",contact:"",message:"",preferredDate:""};
export function validateRequest(raw:RequestFields,form:FormSettings){
 const fields={name:raw.name.trim(),contact:raw.contact.trim(),message:form.message?raw.message.trim():"",preferredDate:form.date?raw.preferredDate:""};
 const digits=fields.contact.replace(/\D/g,"");
 const contactKind=emailAddress(fields.contact)?"email":/^[+\d\s().-]+$/.test(fields.contact)&&digits.length>=5&&digits.length<=20?"phone":null;
 const error:RequestIssue|null=!fields.name?"nameMissing":fields.name.length>100||fields.contact.length>254||fields.message.length>2000?"tooLong":!contactKind?"contactInvalid":fields.preferredDate&&(!/^\d{4}-\d{2}-\d{2}$/.test(fields.preferredDate)||!Number.isFinite(Date.parse(fields.preferredDate))||new Date(fields.preferredDate).toISOString().slice(0,10)!==fields.preferredDate)?"failed":null;
 return {fields,contactKind,error,maybeSpam:(fields.message.match(/(?:https?:\/\/|www\.)[^\s]+/gi)??[]).length>2};
}
export function requestSubject(template:string,name:string){return template.replace("{name}",name.replace(/[\r\n]+/g," ")).slice(0,60);}
export type RequestFilter="all"|"new"|"done";
export const requestFilter=(v:unknown):RequestFilter=>v==="new"||v==="done"?v:"all";
export interface PageRequest {
 id:string;code_id:string|null;page_name:string;code_name:string;name:string;contact:string;contact_kind:"email"|"phone";message:string;preferred_date:string|null;lang:string;status:"new"|"open"|"done";maybe_spam:boolean;created_at:string;expires_at:string;
}
const HOUR=3600000,DAY=24*HOUR;
/**
 * Retention promised in docs/agents/specs/C-37/legal.md: requests are gone after 24 months at the
 * latest, and the scrambled IP after 24 hours at the latest. Jobs run every 10 minutes and nightly,
 * so each cut-off keeps a margin: requests go one day before they expire, IP digests are blanked
 * after 23 hours. Limit rows stay 24 hours without the IP, so the daily caps still count them.
 */
export function retentionCutoffs(now:Date){
 const t=now.getTime();
 return {requestsExpiringBy:new Date(t+DAY).toISOString(),senderBefore:new Date(t-23*HOUR).toISOString(),limitsBefore:new Date(t-DAY).toISOString(),now:now.toISOString()};
}
