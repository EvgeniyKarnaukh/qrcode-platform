import "server-only";
import {serviceSupabase} from "@/modules/core/server";
import type {Code} from "@/modules/codes/server";
import {parsePayment,endedNewsLink,paymentLink} from "../domain/purpose.ts";
import {parseForm} from "../domain/requests.ts";
import {parseBooking} from "../domain/booking.ts";
import {getPage} from "./repository.ts";
import {publicBooking} from "./booking.ts";

export async function pagePurposeSettings(codeId:string,accountId:string|null){
 if(!accountId)return {form:null,booking:null,payment:null};
 const {data,error}=await serviceSupabase().from("page_settings").select("form,booking,payment").eq("code_id",codeId).eq("account_id",accountId).maybeSingle<{form:unknown;booking:unknown;payment:unknown}>();
 if(error)throw new Error("Page settings unavailable");
 return {form:parseForm(data?.form),booking:parseBooking(data?.booking),payment:parsePayment(data?.payment)};
}
export async function publicPayment(code:Code){
 if(!code.ownerId||code.contentType!=="page"||!["active","archived"].includes(code.status))return null;
 return (await pagePurposeSettings(code.id,code.ownerId)).payment;
}
export async function pageDestinationLinks(code:Code,all=false,now=new Date()){
 if(code.contentType!=="page")return [];
 const [content,settings]=await Promise.all([getPage(code.id,code.name??code.slug),pagePurposeSettings(code.id,code.ownerId)]);
 const activeBooking=!all&&["active","archived"].includes(code.status)?await publicBooking(code).catch(()=>null):settings.booking;
 const urls:string[]=[];
 const add=(url:string|null|undefined)=>{if(url&&!urls.includes(url))urls.push(url);};
 const ended=endedNewsLink(content,code.destination,now);
 if(ended&&!all)add(ended);
 else if(all){
  add(content.button?.url);add(content.purposes?.news?.button?.url);
  if(settings.booking?.mode!=="calendar")add(settings.booking?.url);
  add(settings.payment?.url);
  if(content.purposes?.news?.until)add(code.destination);
 }else if(!content.purpose){
  if(activeBooking?.enabled&&activeBooking.mode!=="calendar")add(activeBooking.url);
  if(content.show.button!==false)add(content.button?.url);
 }else{
  if(content.purpose==="news")add(content.purposes?.news?.button?.url);
  if(content.purpose==="pay")add(settings.payment?.url);
  if(content.purpose==="book"&&activeBooking?.enabled&&activeBooking.mode!=="calendar")add(activeBooking.url);
  if((content.purpose==="form"||content.purpose==="book")&&content.purposes?.[content.purpose]?.show.button)add(content.button?.url);
 }
 return urls.map(destination=>({id:code.id,destination,private:!!paymentLink(destination)}));
}
