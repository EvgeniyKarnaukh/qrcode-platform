import "server-only";
import {serviceSupabase} from "@/modules/core/server";
import {inspectPageImage,type PageImageKind} from "../domain/page-image.ts";
import {sha256Hex} from "../domain/sigv4.ts";
import {r2Bucket,r2Delete,r2Get,r2Put} from "./r2.ts";
const key=(id:string)=>"pages/"+id;
export async function uploadPageImage(account:string,kind:PageImageKind,bytes:Uint8Array<ArrayBuffer>){
  const type=inspectPageImage(bytes,kind);
  if(!type) return {error:"photoType" as const};
  const id=sha256Hex(bytes),bucket=r2Bucket();
  const {data,error}=await serviceSupabase().rpc("reserve_page_image",{p_id:id,p_type:type,p_bytes:bucket?null:Buffer.from(bytes).toString("base64"),p_bucket:bucket,p_account:account});
  if(error||data==="failed") return {error:"failed" as const};
  if(data==="limit") return {error:"photoLimit" as const};
  if(bucket){
    const stored=await serviceSupabase().from("page_images").select("r2_bucket").eq("id",id).single<{r2_bucket:string|null}>();
    if(stored.error) throw new Error("Image storage unavailable");
    if(stored.data.r2_bucket===bucket) await r2Put(key(id),bytes,AbortSignal.timeout(6000),type);
    else if(stored.data.r2_bucket) throw new Error("Image belongs to a different bucket");
  }
  return {id};
}
export async function readPageImage(id:string){
  if(!/^[a-f0-9]{64}$/.test(id)) return null;
  const {data,error}=await serviceSupabase().from("page_images").select("type,bytes,r2_bucket").eq("id",id).eq("deleting",false).maybeSingle<{type:string;bytes:string|null;r2_bucket:string|null}>();
  if(error||!data) return null;
  try{
    const bytes=data.bytes?new Uint8Array(Buffer.from(data.bytes,"base64")):data.r2_bucket===r2Bucket()?await r2Get(key(id),AbortSignal.timeout(2500)):null;
    return bytes&&sha256Hex(bytes)===id?{type:data.type,bytes:new Uint8Array(bytes)}:null;
  }catch{return null;}
}
export async function deleteUnusedPageImages(before:string){
  const db=serviceSupabase();
  const {data,error}=await db.rpc("unused_page_images",{p_before:before});
  if(error) throw new Error(error.message);
  let count=0;
  for(const row of (data??[]) as {id:string;r2_bucket:string|null}[]){
    if(row.r2_bucket&&row.r2_bucket!==r2Bucket()) continue;
    const claim=await db.rpc("claim_unused_page_image",{p_id:row.id,p_before:before});
    if(claim.error) throw new Error(claim.error.message);
    if(!claim.data) continue;
    if(row.r2_bucket) await r2Delete(key(row.id),AbortSignal.timeout(6000));
    const removed=await db.from("page_images").delete().eq("id",row.id).eq("deleting",true);
    if(removed.error) throw new Error(removed.error.message);
    count++;
  }
  return count;
}
