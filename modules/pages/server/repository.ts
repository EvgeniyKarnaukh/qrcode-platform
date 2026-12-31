import "server-only";
import { listWorkingPageIds,getCodeById } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";
import {parseBooking} from "../domain/booking.ts";
import { parsePage } from "../domain/content.ts";

/** Only public content; private account settings are never read by C-38. */
export async function getPage(codeId:string, fallbackName="") {
  const {data,error}=await serviceSupabase().from("code_pages").select("content").eq("code_id",codeId).maybeSingle<{content:unknown}>();
  if(error) throw new Error("Page content unavailable");
  return parsePage(data?.content,fallbackName);
}

/** Working page button links for safety checks; never read retained URL destinations. */
export async function listPageLinks(afterId:string|null,limit:number) {
  const ids = await listWorkingPageIds(afterId, limit);
  if (!ids.length) return [];
  const {data,error} = await serviceSupabase().from("code_pages").select("code_id, content")
    .in("code_id",ids).returns<{code_id:string;content:unknown}[]>();
  if(error) throw new Error("Page links unavailable");
  const links = new Map((data??[]).map(r=>[r.code_id,parsePage(r.content).button?.url??null]));
  const {data:settings,error:bookingError}=await serviceSupabase().from("page_settings").select("code_id,account_id,booking").in("code_id",ids).not("booking","is",null).returns<{code_id:string;account_id:string;booking:unknown}[]>();
  if(bookingError)throw new Error("Booking links unavailable");
  const bookings=await Promise.all((settings??[]).map(async r=>{
   const b=parseBooking(r.booking);if(!b?.enabled||b.mode==="calendar")return null;
   const code=await getCodeById(r.code_id);return code?.ownerId===r.account_id?{id:r.code_id,destination:b.url}:null;
  }));
  const byId=new Map(bookings.filter(b=>b!==null).map(b=>[b.id,b]));
  return ids.flatMap(id=>[{id,destination:links.get(id)??null},...(byId.has(id)?[byId.get(id)!]:[])]);

}

export async function insertPendingPage(codeId:string, content:import("../domain/content.ts").PageContent) {
  const {error}=await serviceSupabase().from("code_pages").insert({code_id:codeId,content});
  if(error) throw new Error("Page could not be reserved");
}

export async function getEditablePage(codeId:string, name:string) {
  const {data,error}=await serviceSupabase().from("code_pages").select("content,updated_at").eq("code_id",codeId).maybeSingle<{content:unknown;updated_at:string}>();
  if(error) throw new Error("Page unavailable");
  return {content:parsePage(data?.content,name),version:data?.updated_at??null};
}

export async function saveOwnedPage(accountId:string,userId:string,codeId:string,version:string|null,content:import("../domain/content.ts").PageContent) {
  const {data,error}=await serviceSupabase().rpc("save_code_page", {p_account:accountId,p_user:userId,p_code:codeId,p_version:version,p_content:content});
  if(error) throw new Error("Page could not be saved");
  return data as string|null;
}

/** Public-site origin, not the scanning domain or a user-controlled request header.
 * Local CI uses its own app rather than downloading a real production file. */
export function pageOrigin(){
  const local=process.env.SITE_URL;
  if(process.env.VERCEL_ENV!=="production"&&local){
    try{const u=new URL(local);if(["localhost","127.0.0.1"].includes(u.hostname))return u.origin;}catch{}
  }
  if(process.env.VERCEL_ENV==="preview"&&/^[a-z0-9.-]+\.vercel\.app$/i.test(process.env.VERCEL_URL??""))return "https://"+process.env.VERCEL_URL;
  return "https://lifetimeqrcode.com";
}
