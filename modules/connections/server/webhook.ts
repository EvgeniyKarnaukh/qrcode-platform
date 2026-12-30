import "server-only";
import {lookup} from "node:dns/promises";
import {request} from "node:https";
import {webhookUrlIssue} from "@/modules/api";
import {deliver} from "@/modules/api/server";
import {deliveryResult, requestEvent, type RequestEventData} from "../domain/delivery.ts";

// IPv4 global unicast only. Reject special-purpose blocks, including cloud metadata and CGNAT.
// Pin the checked IP for the TLS connection; never let a later DNS lookup change the target.
function publicIp(ip:string) {
 const [a,b,c]=ip.split(".").map(Number);
 return a>0&&a<224&&a!==10&&a!==127&&!(a===100&&b>=64&&b<=127)&&!(a===169&&b===254)&&!(a===172&&b>=16&&b<=31)&&!(a===192&&(b===168||b===0||b===88&&c===99))&&!(a===198&&(b===18||b===19||b===51&&c===100))&&!(a===203&&b===0&&c===113);
}
function fake(){
 if(process.env.VERCEL_ENV==="production"||!process.env.CONNECTIONS_TEST_RECEIVER)return undefined;
 try{const u=new URL(process.env.CONNECTIONS_TEST_RECEIVER);return u.protocol==="http:"&&["localhost","127.0.0.1"].includes(u.hostname)?u.toString():undefined;}catch{return undefined;}
}
async function address(url:string) {
 if(webhookUrlIssue(url))throw new Error("blocked");
 if(fake()&&new URL(url).hostname==="hooks.connection-fixture.com")return "fixture";
 const entries=await lookup(new URL(url).hostname,{all:true,family:4});
 if(!entries.length||entries.some(e=>!publicIp(e.address)))throw new Error("blocked");
 return entries[0].address;
}
export async function allowedWebhook(url:string) {
 try{await address(url);return true;}catch{return false;}
}
const pinnedFetch:typeof fetch=async (input,init)=>{
 const url=new URL(String(input)),ip=await address(url.toString());
 if(ip==="fixture")return fetch(fake()!,init);
 return new Promise<Response>((resolve,reject)=>{
  const req=request(url,{method:"POST",headers:init?.headers as Record<string,string>,signal:init?.signal??undefined,
   agent:false,family:4,lookup:(_host,_options,cb)=>cb(null,ip,4)},res=>{
   const status=res.statusCode??500;res.destroy();resolve(new Response(null,{status}));
  });
  req.on("error",reject);req.end(String(init?.body??""));
 });
};
export type Secret={url:string;signing:string};
export async function send(r:RequestEventData,secret:Secret){
 return deliveryResult(await deliver({url:secret.url,secret:secret.signing},requestEvent(r),{"Idempotency-Key":r.id},pinnedFetch));
}
