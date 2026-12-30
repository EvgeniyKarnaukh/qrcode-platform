// No Next fetch instrumentation: Pipedrive's documented exact email lookup is
// the only visitor-data-in-query exception. Never log the URL, raw error or body.
import {request as httpsRequest} from "node:https";
import {request as httpRequest} from "node:http";
import type {CrmReason} from "../domain/crm.ts";

export class CrmError extends Error {
 readonly reason:CrmReason;
 constructor(reason:CrmReason){super(reason);this.reason=reason;this.name="CrmError";}
}
export type HttpResult = {status:number;data:unknown};
export type CrmHttp = (url:URL,method:string,headers:Record<string,string>,body?:string)=>Promise<HttpResult>;
export const crmHttp:CrmHttp = (url,method,headers,body)=>new Promise((resolve,reject)=>{
 const fail=()=>reject(new CrmError("delivery"));
 let target=url;
 // Only a local fixture may override service addresses, and never on production.
 const fixture=process.env.CRM_TEST_BASE;
 if(fixture&&process.env.VERCEL_ENV!=="production"&&process.env.SITE_URL==="http://localhost:3000"){
  try{const base=new URL(fixture);if(base.protocol==="http:"&&["localhost","127.0.0.1"].includes(base.hostname)){
   target=new URL("/"+url.hostname+url.pathname+url.search,base);
  }}catch{return fail();}
 }
 if(target.protocol!=="https:"&&target===url)return fail();
 const send=target.protocol==="https:"?httpsRequest:httpRequest;
 const req=send(target,{method,headers:{...headers,...(body===undefined?{}:{"Content-Length":String(Buffer.byteLength(body))})},agent:false,signal:AbortSignal.timeout(10000)},res=>{
  const chunks:Buffer[]=[];let size=0;
  res.on("data",(chunk:Buffer)=>{size+=chunk.length;if(size>1024*1024){res.destroy();fail();}else chunks.push(chunk);});
  res.on("error",fail);
  res.on("end",()=>{let data:unknown=null;try{data=JSON.parse(Buffer.concat(chunks).toString());}catch{/* Non-JSON response. Never surface it. */}
   resolve({status:res.statusCode??500,data});
  });
 });
 req.on("error",fail);req.end(body);
});
export function object(value:unknown):Record<string,unknown>{return value&&typeof value==="object"&&!Array.isArray(value)?value as Record<string,unknown>:{};}
export function array(value:unknown):unknown[]{return Array.isArray(value)?value:[];}
export function id(value:unknown):string|null{return (typeof value==="string"||typeof value==="number")&&/^\d+$/.test(String(value))?String(value):null;}
export function check(response:HttpResult){
 if(response.status===401||object(response.data).error==="invalid_grant"||object(response.data).code==="INVALID_TOKEN")throw new CrmError("authorization");
 if(response.status===429||response.status>=500||response.status<200||response.status>=300&&response.status<400)throw new CrmError("delivery");
 if(response.status>=400)throw new CrmError("rejected");
 return object(response.data);
}
