import "server-only";
import {randomUUID} from "node:crypto";
import {serviceSupabase} from "@/modules/core/server";
export async function withCrmLock<T>(id:string,work:(token:string)=>Promise<T>):Promise<T|undefined>{
 const token=randomUUID();
 // Wait briefly for a competing refresh/delivery; if busy, leave the job in
 // the queue without claiming it. Never take over a live lease.
 for(let attempt=0;attempt<20;attempt++){
  const {data,error}=await serviceSupabase().rpc("lock_crm_connection",{p_id:id,p_token:token});
  if(error)return undefined;
  if(data){try{return await work(token);}finally{await serviceSupabase().rpc("unlock_crm_connection",{p_id:id,p_token:token});}}
  await new Promise(resolve=>setTimeout(resolve,250));
 }
}
