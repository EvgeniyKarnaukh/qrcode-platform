import "server-only";
import {serviceSupabase} from "@/modules/core/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import type {Code} from "@/modules/codes/server";
import {connectionsEnabled,calendarSummary} from "@/modules/connections/server";
import {parseBooking,type BookingSettings} from "../domain/booking.ts";
import {workingPage} from "./flags.ts";
import type {PageContent} from "../domain/content.ts";
import type {FormSettings} from "../domain/requests.ts";
export async function editorBooking(codeId:string,accountId:string){
 const {data,error}=await serviceSupabase().from("page_settings").select("booking").eq("code_id",codeId).eq("account_id",accountId).maybeSingle<{booking:unknown}>();
 if(error)throw new Error("Booking unavailable");
 return parseBooking(data?.booking);
}
export async function publicBooking(code:Code){
 if(!workingPage(code)||!connectionsEnabled()||!can(await getEntitlements(code.ownerId),"page_booking"))return null;
 const b=await editorBooking(code.id,code.ownerId);
 if(b?.mode==="calendar"){const calendar=await calendarSummary(code.ownerId).catch(()=>null);if(calendar?.status!=="on"||!calendar.settings)return null;}
 return b?.enabled?b:null;
}
export async function savePageAndBooking(accountId:string,userId:string,id:string,version:string|null,content:PageContent,form:FormSettings|null,booking:BookingSettings){
 const {data,error}=await serviceSupabase().rpc("save_page_with_booking",{p_account:accountId,p_user:userId,p_code:id,p_version:version,p_content:content,p_form:form,p_booking:booking});
 if(error)throw new Error("Page save failed");
 return data as string|null;
}
