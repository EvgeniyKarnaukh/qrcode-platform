import {getDestinationIssue} from "@/modules/codes";
import type {PageContent} from "./content.ts";
import type {FormSettings} from "./requests.ts";
import type {BookingSettings} from "./booking.ts";

export const pagePurposes=["form","book","news","pay"] as const;
export type PagePurpose=typeof pagePurposes[number];
export type PurposeShow={contact:boolean;hours:boolean;note:boolean;form?:boolean;button?:boolean};
export type NewsUntil={date:string;timeZone:string};
type Common={title:string;show:PurposeShow};
export type PurposeSettings={form?:Common;book?:Common;news?:Common&{text:string;button:{label:string;url:string}|null;until?:NewsUntil};pay?:Common&{amount:string}};
export type PaymentSettings={url:string};
export const isPagePurpose=(v:unknown):v is PagePurpose=>typeof v==="string"&&pagePurposes.includes(v as PagePurpose);

export const paymentProviders=[
 {name:"Stripe",host:"buy.stripe.com",prefix:"/"},
 {name:"PayPal",host:"www.paypal.com",prefix:"/ncp/payment/"},
 {name:"PayPal",host:"www.paypal.com",prefix:"/paypalme/"},
 {name:"PayPal",host:"paypal.me",prefix:"/"},
] as const;
export const paymentProviderNames=[...new Set(paymentProviders.map(p=>p.name))];
export function paymentLink(value:unknown){
 if(typeof value!=="string"||getDestinationIssue(value)||!/^https:\/\//i.test(value))return null;
 try{
  const url=new URL(value),authority=value.match(/^https:\/\/([^/?#]+)/i)?.[1];
  if(!authority||authority.toLowerCase()!==url.hostname||url.username||url.password||url.port||url.protocol!=="https:")return null;
  const provider=paymentProviders.find(p=>url.hostname===p.host&&url.pathname.startsWith(p.prefix)&&url.pathname.length>p.prefix.length&&/[a-zA-Z0-9]/.test(url.pathname.slice(p.prefix.length)));
  return provider?{url:url.href,host:provider.host,provider:provider.name}:null;
 }catch{return null;}
}
export function parsePayment(value:unknown):PaymentSettings|null{
 const link=paymentLink(object(value).url);return link?{url:link.url}:null;
}
const object=(v:unknown):Record<string,unknown>=>v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const string=(v:unknown,max:number)=>typeof v==="string"?Array.from(v).slice(0,max).join(""):"";
const length=(v:unknown,max:number)=>typeof v==="string"&&Array.from(v).length<=max;
const safeLink=(v:unknown):v is string=>typeof v==="string"&&/^https:\/\//i.test(v)&&!getDestinationIssue(v);
export function parseUntil(v:unknown):NewsUntil|null{
 const o=object(v),d=o.date,z=o.timeZone;
 if(typeof d!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d||typeof z!=="string"||z.length>100)return null;
 try{new Intl.DateTimeFormat("en",{timeZone:z});return {date:d,timeZone:z};}catch{return null;}
}
export function newsEnded(until:NewsUntil|undefined,now:Date){
 const valid=parseUntil(until);if(!valid||!Number.isFinite(now.getTime()))return false;
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:valid.timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).map(p=>[p.type,p.value]));
 return parts.year+"-"+parts.month+"-"+parts.day>valid.date;
}
/** Matches the existing redirect resolver's http(s) rule for legacy kept links. */
export function endedNewsLink(content:PageContent,kept:string|null,now:Date){
 if(content.purpose!=="news"||!newsEnded(content.purposes?.news?.until,now)||!kept)return null;
 try{const u=new URL(kept);return u.protocol==="http:"||u.protocol==="https:"?u.href:null;}catch{return null;}
}
export function parsePurposes(value:unknown):PurposeSettings{
 const raw=object(value),result:PurposeSettings={};
 for(const purpose of pagePurposes){
  if(!raw[purpose]||typeof raw[purpose]!=="object"||Array.isArray(raw[purpose]))continue;
  const v=object(raw[purpose]),s=object(v.show),common:Common={title:string(v.title,60),show:{contact:s.contact===true,hours:s.hours===true,note:s.note===true,...(purpose==="book"?{form:s.form===true}:{}),...((purpose==="book"||purpose==="form")&&s.button===true?{button:true}:{})}};
  if(purpose==="news"){
   const b=object(v.button),until=parseUntil(v.until);
   result.news={...common,text:string(v.text,600),button:safeLink(b.url)&&string(b.label,30).trim()?{label:string(b.label,30),url:b.url}:null,...(until?{until}:{})};
  }else if(purpose==="pay")result.pay={...common,amount:string(v.amount,20)};
  else result[purpose]=common;
 }
 return result;
}
export function validPurposes(value:unknown):boolean{
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const raw=object(value);
 for(const [key,input] of Object.entries(raw)){
  if(!isPagePurpose(key)||!input||typeof input!=="object"||Array.isArray(input))return false;
  const v=object(input),s=object(v.show);
  if(!length(v.title,60)||!v.show||["contact","hours","note"].some(k=>typeof s[k]!=="boolean")||
   (s.form!==undefined&&(key!=="book"||typeof s.form!=="boolean"))||
   (s.button!==undefined&&(!["form","book"].includes(key)||typeof s.button!=="boolean")))return false;
  if(key==="pay"&&!length(v.amount,20))return false;
  if(key==="news"){
   if(!length(v.text,600)||v.until!==undefined&&!parseUntil(v.until))return false;
   if(v.button!==null&&v.button!==undefined){const b=object(v.button);if(!length(b.label,30)||!String(b.label).trim()||!safeLink(b.url))return false;}
  }
 }
 return true;
}
export function currentPurpose(content:PageContent,form?:FormSettings|null,booking?:BookingSettings|null):PagePurpose{
 return content.purpose??(booking?.enabled?"book":form?.enabled?"form":"news");
}
/** Build a draft without changing the open page or overwriting another purpose's fields. */
export function toPurpose(content:PageContent,form:FormSettings|null|undefined,booking:BookingSettings|null|undefined,purpose:PagePurpose):PageContent{
 const current=currentPurpose(content,form,booking),purposes={...content.purposes};
 const shared:PurposeShow={contact:content.show.contact,hours:content.show.hours,note:!!content.note};
 const seed=(p:PagePurpose)=>{
  const show={...shared,...(p==="book"?{form:!!form?.enabled}:{}),...((p==="form"||p==="book")&&content.button&&content.show.button!==false?{button:true}:{})};
  if(p==="news")purposes.news={title:"",show,text:"",button:content.show.button!==false?content.button:null};
  else if(p==="pay")purposes.pay={title:"",show,amount:""};
  else purposes[p]={title:"",show};
 };
 if(!purposes[current])seed(current);
 if(!purposes[purpose])seed(purpose);
 return {...content,purpose,purposes};
}
export function purposeFlags(content:PageContent){
 const purpose=content.purpose;
 return {form:purpose==="form"||purpose==="book"&&content.purposes?.book?.show.form===true,booking:purpose==="book"};
}
