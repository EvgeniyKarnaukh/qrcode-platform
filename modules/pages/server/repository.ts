import "server-only";
import { listWorkingPageIds } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";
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
  return ids.map(id=>({id,destination:links.get(id)??null}));
}
