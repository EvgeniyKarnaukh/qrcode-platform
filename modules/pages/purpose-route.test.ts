import {test} from "node:test";
import assert from "node:assert/strict";
import {stubImports} from "../testing.ts";
const {parsePage}=await import("./domain/content.ts");
const {toPurpose}=await import("./domain/purpose.ts");
const hosted=await import("@/app/qr/[slug]/hosted");
const code={id:"code",ownerId:null,slug:"example",name:"Garden",contentType:"page",destination:"https://example.com/retained",status:"active"};
const content=toPurpose(parsePage({name:"Garden",text:"Announcement"}),null,null,"news");
content.purposes!.news!.until={date:"2000-01-01",timeZone:"Europe/Dublin"};
let failRead=false,counts=0;
const pending:(()=>unknown)[]=[];
stubImports({
 "./hosted":{hostedPage:hosted.hostedPage,vcardFile:hosted.vcardFile},
 "next/server":{after:(job:()=>unknown)=>pending.push(job)},
 "@/modules/analytics/server":{recordScans:async()=>{counts++;}},
 "@/modules/codes/server":{getCodeBySlug:async()=>code,syncEdge:async()=>{},toRedirectRecord:()=>({...code,codeId:code.id})},
 "@/modules/domains/server":{resolveLinkHost:async()=>null},
 "@/modules/entitlements/server":{getEntitlements:async()=>({})},
 "@/modules/redirect/server":{publishLinkHost:async()=>{}},
 "@/modules/pages/server":{getPage:async()=>{if(failRead)throw Error("Unavailable");return content;},pageOrigin:()=>"https://example.com",publicForm:async()=>null,publicBooking:async()=>null,publicPayment:async()=>null},
});
const {GET}=await import("@/app/qr/[slug]/route");
test("ended news redirects without recounting Worker scans, stays available without kept link or readable content",async()=>{
 const get=()=>GET(new Request("https://example.com/qr/example",{headers:{"user-agent":"Mozilla/5.0","accept-language":"en"}}),{params:Promise.resolve({slug:code.slug})});
 const ended=await get();
 assert.equal(ended.status,302);assert.equal(ended.headers.get("location"),code.destination);assert.equal(ended.headers.get("cache-control"),"no-store");
 code.destination="";
 const noLink=await get();assert.equal(noLink.status,200);assert.match(await noLink.text(),/Garden/);
 code.destination="https://example.com/retained";failRead=true;
 const failed=await get();assert.equal(failed.status,200);assert.match(await failed.text(),/Garden/);
 for(const job of pending)await job();
 assert.equal(counts,0);
});
