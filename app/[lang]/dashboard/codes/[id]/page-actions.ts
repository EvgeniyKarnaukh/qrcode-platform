"use server";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {getCodeById,switchOwnedCodeToPage} from "@/modules/codes/server";
import {parsePage,validatePage,type PageContent,type PageIssues,parseForm,type FormSettings,parseBooking,type BookingSettings} from "@/modules/pages";
import {editorBooking,saveOwnedPage,savePageAndForm,pageFormsEnabled,prepareConfirmation,sendFormConfirmation,savePageAndBooking} from "@/modules/pages/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {connectionsEnabled,calendarSummary} from "@/modules/connections/server";
import {screenDestination} from "@/modules/safety/server";
import {revalidatePath} from "next/cache";

async function editorAccount(){
  const user=await getCurrentUser();
  if(!user)return null;
  const account=await getAccountContext(user.id,user.email);
  return hasPermission(account,"codes.edit")?{accountId:account.accountId,userId:user.id}:null;
}
export async function makePage(codeId:string){
  const account=await editorAccount();
  if(!account)return false;
  const code=await getCodeById(codeId);
  if(!code||code.ownerId!==account.accountId)return false;
  const result=await switchOwnedCodeToPage(account.accountId,codeId,parsePage(null,code.name||code.slug));
  if(result){revalidatePath("/[lang]/dashboard","page");revalidatePath("/[lang]/dashboard/codes/[id]","page");}
  return result;
}
export type PageSaveResult={version:string;confirmation?:boolean}|{error:"failed"|"changedElsewhere"|"unsafe"|"invalid";issues?:PageIssues};
export async function savePage(codeId:string,version:string|null,content:PageContent,form?:FormSettings,booking?:BookingSettings):Promise<PageSaveResult>{
  try{
    const account=await editorAccount();
    if(!account)return {error:"failed"};
    const code=await getCodeById(codeId);
    if(!code||code.ownerId!==account.accountId||code.contentType!=="page"||!["active","archived"].includes(code.status))return {error:"failed"};
    const issues=validatePage(content);
    if(Object.keys(issues).length)return {error:"invalid",issues};
    const parsed=parsePage(content);
    if(parsed.button&&!(await screenDestination(parsed.button.url,"edit",codeId)).allowed)return {error:"unsafe",issues:{button:"invalid"}};
    const settings=form===undefined?null:parseForm(form);
    if(form!==undefined&&(!settings||!pageFormsEnabled()||!can(await getEntitlements(account.accountId),"page_form")))return {error:"failed"};
    const book=booking===undefined?null:parseBooking(booking);
    if(booking!==undefined&&(!book||!connectionsEnabled()||!can(await getEntitlements(account.accountId),"page_booking")))return {error:"invalid",issues:{show:"invalid"}};
    if(book?.enabled&&book.mode==="calendar"){const calendar=await calendarSummary(account.accountId);if(calendar?.status!=="on"||!calendar.settings){const prior=await editorBooking(codeId,account.accountId);if(JSON.stringify(prior)!==JSON.stringify(book))return {error:"invalid",issues:{show:"invalid"}};}}
    if(book?.url&&!(await screenDestination(book.url,"edit",codeId)).allowed)return {error:"unsafe",issues:{show:"invalid"}};
    const result=book?await savePageAndBooking(account.accountId,account.userId,codeId,version,parsed,settings,book):settings?await savePageAndForm(account.accountId,account.userId,codeId,version,parsed,settings):await saveOwnedPage(account.accountId,account.userId,codeId,version,parsed);
    if(result==="conflict")return {error:"changedElsewhere"};
    if(result==="image")return {error:"invalid",issues:{cover:"invalid"}};
    if(!result||result==="denied")return {error:"failed"};
    revalidatePath("/[lang]/dashboard/codes/[id]","page");
    revalidatePath("/[lang]/dashboard/codes/[id]/page","page");
    const confirmation=settings?await prepareConfirmation(codeId,account.accountId,settings).catch(()=>null):null;
    const sent=confirmation?await sendFormConfirmation(confirmation).catch(()=>false):false;
    return {version:result,confirmation:sent};
  }catch{return {error:"failed"};}
}
