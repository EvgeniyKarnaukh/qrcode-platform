import {test} from "node:test";
import assert from "node:assert/strict";
import {sendCrm} from "./crm-deliver.ts";
import {crmHttp,CrmError,type CrmHttp} from "./crm-http.ts";
import {exchange,refresh,revoke,pipedriveApi,zohoRegion,authorizationUrl,hash,randomState} from "./crm-oauth.ts";
import {crmServices,salesforceId} from "../domain/crm.ts";
import type {RequestEventData} from "../domain/delivery.ts";
const r:RequestEventData={id:"req",name:"Guest <b>",contact:"guest@example.com",contact_kind:"email",message:"<script>message</script>",page_name:"Garden",code_name:"Garden",slug:"G",created_at:"2026-12-30T12:00:00Z",preferred_date:null};
const secret={access:"access-token",refresh:"refresh-token",expires:Date.now()+1000,api:"https://company.pipedrive.com"};
test("allowlisted region and tenant domains; no arbitrary host or bearer in URL",()=>{
 assert.equal(zohoRegion("https://accounts.zoho.eu"),"https://www.zohoapis.eu");
 for(const u of ["https://accounts.zoho.eu.evil.com","https://accounts.zoho.eu@evil.com","__proto__","https://accounts.zoho.eu/"])assert.equal(zohoRegion(u),null);
 assert.equal(pipedriveApi("https://company.pipedrive.com"),"https://company.pipedrive.com");
 for(const u of ["https://company.pipedrive.com.evil.com","https://u@company.pipedrive.com","http://company.pipedrive.com","https://company.pipedrive.com:8080","https://company.pipedrive.com/a"])assert.equal(pipedriveApi(u),null);
 assert.equal(salesforceId("00D000000000001"),true);assert.equal(salesforceId("not-an-org"),false);
 const state=randomState();assert.equal(state.length,43);assert.equal(hash(state).length,64);
 const auth=authorizationUrl("zoho",state,randomState());
 assert.equal(auth.searchParams.get("state"),state);assert.equal(auth.searchParams.get("code_challenge_method"),"S256");assert.equal(auth.searchParams.has("client_secret"),false);
});
for(const service of crmServices.filter(s=>s!=="salesforce")){
 test(service+" sends same email twice to one record and two separate notes, never overwrites",async()=>{
  let found=false,creates=0,notes=0;
  const http:CrmHttp=async(url,method,headers,body)=>{
   assert.equal(url.protocol,"https:");assert.ok(!url.href.includes(secret.access));assert.ok(!url.href.includes(secret.refresh));
   assert.ok(headers.Authorization?.includes(secret.access));const path=url.pathname;
   if(path.endsWith("search")||path.endsWith("coql")){
    assert.ok(method==="POST"||service==="pipedrive"&&method==="GET");
    return {status:200,data:service==="hubspot"?{results:found?[{id:"1"}]:[]}:service==="pipedrive"?{success:true,data:{items:found?[{item:{id:1}}]:[]}}:{data:found?[{id:"1"}]:[]}};
   }
   assert.equal(method,"POST");
   if(path.toLowerCase().endsWith("notes")){
    notes++;assert.ok(body?.includes("Garden"));assert.ok(body?.includes("message"));
    if(service!=="zoho")assert.ok(!body?.includes("<script>"));
    return {status:201,data:service==="pipedrive"?{success:true}:service==="zoho"?{data:[{status:"success"}]}:{}};
   }
   creates++;found=true;assert.ok(body?.includes(r.contact)||body?.includes("+3531234567"));
   return {status:201,data:service==="hubspot"?{id:"1"}:service==="pipedrive"?{success:true,data:{id:1}}:{data:[{status:"success",details:{id:"1"}}]}};
  };
  const s=service==="zoho"?{...secret,api:"https://www.zohoapis.eu",accounts:"https://accounts.zoho.eu"}:secret;
  assert.equal(await sendCrm(service,r,s,http),"sent");
  assert.equal(await sendCrm(service,{...r,id:"req2"},s,http),"sent");
  assert.equal(creates,1);assert.equal(notes,2);
  // Phone-only requests do not look up an existing record.
  found=false;assert.equal(await sendCrm(service,{...r,contact_kind:"phone",contact:"+3531234567"},s,async(url,method,headers,body)=>{
   assert.ok(!url.pathname.endsWith("search")&&!url.pathname.endsWith("coql"));return http(url,method,headers,body);
  }),"sent");
 });
}
test("Pipedrive search error is converted into fixed reason, never URL, token or response text",async()=>{
 let urlSeen="";const original=console.error;const logged:string[]=[];
 console.error=(...args:unknown[])=>{logged.push(args.join(" "));};
 try{
  const result=await sendCrm("pipedrive",r,secret,async(url)=>{
   urlSeen=url.href;assert.equal(url.searchParams.get("term"),r.contact);throw new Error(url.href);
  });
  assert.equal(result,"retry");assert.ok(urlSeen.includes("guest%40example.com"));assert.deepEqual(logged,[]);assert.ok(!result.includes(urlSeen));
 }finally{console.error=original;}
 // The real transport returns only a fixed error for non-HTTPS without issuing a request.
 await assert.rejects(crmHttp(new URL("http://example.invalid/?term=private"),"GET",{}),error=>error instanceof CrmError&&error.message==="delivery");
});
test("Salesforce form handover only, one submission, no email in URL",async()=>{
 let calls=0;
 assert.equal(await sendCrm("salesforce",r,{org:"00D000000000001"},async(url,method,_headers,body)=>{
  calls++;assert.equal(method,"POST");assert.ok(!url.href.includes(r.contact));const form=new URLSearchParams(body);
  assert.equal(form.get("oid"),"00D000000000001");assert.equal(form.get("email"),r.contact);assert.equal(form.get("lead_source"),r.page_name);return {status:302,data:null};
 }),"sent");assert.equal(calls,1);
});
test("invalid grant is fixed authorization error, refresh rotates token, all revocations POST body",async()=>{
 for(const service of ["hubspot","pipedrive","zoho"] as const){
  const s=service==="zoho"?{...secret,accounts:"https://accounts.zoho.eu",api:"https://www.zohoapis.eu"}:secret;
  const updated=await refresh(service,s,async(url,method,_headers,body)=>{
   assert.equal(method,"POST");assert.ok(!url.search);assert.equal(new URLSearchParams(body).get("refresh_token"),secret.refresh);
   return {status:200,data:{access_token:"new-access",refresh_token:"new-refresh",expires_in:3600}};
  });
  assert.equal(updated.refresh,"new-refresh");
  await revoke(service,updated,async(url,method,_headers,body)=>{assert.equal(method,"POST");assert.ok(!url.href.includes("new-refresh"));assert.equal(new URLSearchParams(body).get("token"),"new-refresh");return {status:200,data:{}};});
  await assert.rejects(refresh(service,s,async()=>({status:400,data:{error:"invalid_grant",error_description:"secret"}})),error=>error instanceof CrmError&&error.reason==="authorization"&&error.message==="authorization");
 }
 await assert.rejects(exchange("zoho","code","verifier","https://evil.com",async()=>{assert.fail("no external request");}),CrmError);
});
