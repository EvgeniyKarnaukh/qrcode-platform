"use server";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {getCodeById,switchOwnedCodeToPage} from "@/modules/codes/server";
import {parsePage,validatePage,type PageContent,type PageIssues} from "@/modules/pages";
import {saveOwnedPage} from "@/modules/pages/server";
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
export type PageSaveResult={version:string}|{error:"failed"|"changedElsewhere"|"unsafe"|"invalid";issues?:PageIssues};
export async function savePage(codeId:string,version:string|null,content:PageContent):Promise<PageSaveResult>{
  try{
    const account=await editorAccount();
    if(!account)return {error:"failed"};
    const code=await getCodeById(codeId);
    if(!code||code.ownerId!==account.accountId||code.contentType!=="page"||!["active","archived"].includes(code.status))return {error:"failed"};
    const issues=validatePage(content);
    if(Object.keys(issues).length)return {error:"invalid",issues};
    const parsed=parsePage(content);
    if(parsed.button&&!(await screenDestination(parsed.button.url,"edit",codeId)).allowed)return {error:"unsafe",issues:{button:"invalid"}};
    const result=await saveOwnedPage(account.accountId,account.userId,codeId,version,parsed);
    if(result==="conflict")return {error:"changedElsewhere"};
    if(result==="image")return {error:"invalid",issues:{cover:"invalid"}};
    if(!result||result==="denied")return {error:"failed"};
    revalidatePath("/[lang]/dashboard/codes/[id]","page");
    revalidatePath("/[lang]/dashboard/codes/[id]/page","page");
    return {version:result};
  }catch{return {error:"failed"};}
}
