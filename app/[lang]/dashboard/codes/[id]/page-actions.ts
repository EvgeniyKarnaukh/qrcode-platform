"use server";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {getCodeById,switchOwnedCodeToPage,saveOwnedCodePurpose,switchOwnedCodePurpose,type Code} from "@/modules/codes/server";
import {parsePage,validatePage,type PageContent,type PageIssues,parseForm,type FormSettings,parseBooking,type BookingSettings,purposeFlags,paymentLink,parsePayment,isPagePurpose,type PaymentSettings,type PagePurpose} from "@/modules/pages";
import {editorBooking,saveOwnedPage,savePageAndForm,pageFormsEnabled,prepareConfirmation,sendFormConfirmation,savePageAndBooking,pagePurposeSettings,getEditablePage} from "@/modules/pages/server";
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
    if(content.purpose)return savePurpose(codeId,version,content,form,booking);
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

type Settings=Awaited<ReturnType<typeof pagePurposeSettings>>;
async function checkedPurpose(accountId:string,code:Code,content:PageContent,settings:Settings,prior:Settings):Promise<PageSaveResult|null>{
  const issues=validatePage(content);
  if(Object.keys(issues).length||!content.purpose)return {error:"invalid",issues};
  const flags=purposeFlags(content),entitlements=flags.form||flags.booking?await getEntitlements(accountId):null;
  if(flags.form&&(!settings.form||!pageFormsEnabled()||!entitlements||!can(entitlements,"page_form")))return {error:"invalid",issues:{show:"invalid"}};
  if(flags.booking&&(!settings.booking||!connectionsEnabled()||!entitlements||!can(entitlements,"page_booking")))return {error:"invalid",issues:{show:"invalid"}};
  if(flags.booking){
    const book=parseBooking({...settings.booking,enabled:true});
    if(!book)return {error:"invalid",issues:{show:"invalid"}};
    if(book.mode==="calendar"){
      const calendar=await calendarSummary(accountId);
      if((calendar?.status!=="on"||!calendar.settings)&&JSON.stringify(prior.booking)!==JSON.stringify(book))return {error:"invalid",issues:{show:"invalid"}};
    }
  }
  const news=content.purposes?.news;
  if(content.purpose==="news"&&!news?.title.trim()&&!news?.text.trim()&&!content.name.trim()&&!content.text.trim())return {error:"invalid",issues:{purposes:"required"}};
  if(content.purpose==="pay"&&(!content.purposes?.pay?.title.trim()||!settings.payment))return {error:"invalid",issues:{purposes:"required"}};
  const links=[content.button?.url,news?.button?.url,settings.booking?.url,settings.payment?.url,news?.until?code.destination:null];
  if(news?.until){try{if(!code.destination||!["http:","https:"].includes(new URL(code.destination).protocol))return {error:"invalid",issues:{purposes:"invalid"}};}catch{return {error:"invalid",issues:{purposes:"invalid"}};}}
  for(const url of new Set(links.filter((v):v is string=>!!v))){
    if(!(await screenDestination(url,"edit",code.id,!!paymentLink(url))).allowed)return {error:"unsafe",issues:{purposes:"invalid"}};
  }
  return null;
}
function saved(result:string|null):PageSaveResult{
  if(result==="conflict")return {error:"changedElsewhere"};
  if(result==="image")return {error:"invalid",issues:{cover:"invalid"}};
  if(!result||result==="denied")return {error:"failed"};
  revalidatePath("/[lang]/dashboard","page");
  revalidatePath("/[lang]/dashboard/codes/[id]","page");
  revalidatePath("/[lang]/dashboard/codes/[id]/page","page");
  return {version:result};
}
export async function savePurpose(codeId:string,version:string|null,content:PageContent,form?:FormSettings,booking?:BookingSettings,payment?:PaymentSettings|null):Promise<PageSaveResult>{
  try{
    const account=await editorAccount();
    if(!account)return {error:"failed"};
    const code=await getCodeById(codeId);
    if(!code||code.ownerId!==account.accountId||!["url","page"].includes(code.contentType)||!["active","archived"].includes(code.status))return {error:"failed"};
    const issues=validatePage(content);if(Object.keys(issues).length)return {error:"invalid",issues};
    const parsed=parsePage(content),flags=purposeFlags(parsed),prior=await pagePurposeSettings(codeId,account.accountId);
    const settings={
      form:form===undefined?prior.form:parseForm({...form,enabled:flags.form}),
      booking:booking===undefined?prior.booking:parseBooking({...booking,enabled:flags.booking}),
      payment:payment===undefined?prior.payment:parsePayment(payment),
    };
    if(form!==undefined&&!settings.form||booking!==undefined&&!settings.booking||payment!=null&&!settings.payment)return {error:"invalid",issues:{purposes:"invalid"}};
    const error=await checkedPurpose(account.accountId,code,parsed,settings,prior);
    if(error)return error;
    const result=saved(await saveOwnedCodePurpose(account.accountId,account.userId,codeId,version,parsed,settings.form,settings.booking,settings.payment));
    if("error" in result)return result;
    const confirmation=flags.form&&settings.form?await prepareConfirmation(codeId,account.accountId,{...settings.form,enabled:true}).catch(()=>null):null;
    return {...result,confirmation:confirmation?await sendFormConfirmation(confirmation).catch(()=>false):false};
  }catch{return {error:"failed"};}
}
export async function switchPurpose(codeId:string,purpose:PagePurpose):Promise<PageSaveResult>{
  try{
    const account=await editorAccount();if(!account||!isPagePurpose(purpose))return {error:"failed"};
    const code=await getCodeById(codeId);
    if(!code||code.ownerId!==account.accountId||code.contentType!=="page"||!["active","archived"].includes(code.status))return {error:"failed"};
    const [{content,version},settings]=await Promise.all([getEditablePage(codeId,code.name??code.slug),pagePurposeSettings(codeId,account.accountId)]);
    const error=await checkedPurpose(account.accountId,code,{...content,purpose},settings,settings);
    if(error)return error;
    return saved(await switchOwnedCodePurpose(account.accountId,account.userId,codeId,purpose,version));
  }catch{return {error:"failed"};}
}

/** Undo a switch to Link using only the retained page owned by this account. */
export async function restorePurpose(codeId:string,purpose:PagePurpose):Promise<PageSaveResult>{
  if(!isPagePurpose(purpose))return {error:"failed"};
  const account=await editorAccount();
  if(!account)return {error:"failed"};
  const code=await getCodeById(codeId);
  if(!code||code.ownerId!==account.accountId||!["url","page"].includes(code.contentType))return {error:"failed"};
  if(code.contentType==="page")return switchPurpose(codeId,purpose);
  const [{content,version},settings]=await Promise.all([getEditablePage(codeId,code.name??code.slug),pagePurposeSettings(codeId,account.accountId)]);
  const {toPurpose}=await import("@/modules/pages");
  return savePurpose(codeId,version,toPurpose(content,settings.form,settings.booking,purpose));
}
