import {test} from "node:test";
import assert from "node:assert/strict";
import {FakeDb,stubImports} from "../testing.ts";
const secret="https://buy.stripe.com/private-test-token";
const code={id:"code",ownerId:"owner",contentType:"page",status:"active",name:"Test",slug:"test",destination:"https://example.com/retained"};
const news="https://example.com/news",book="https://example.com/book";
const db=new FakeDb({code_pages:[{code_id:code.id,content:{name:"Test",purpose:"news",purposes:{news:{title:"News",show:{contact:true,hours:false,note:false},text:"News",button:{label:"More",url:news},until:{date:"2099-01-01",timeZone:"UTC"}}}}}],page_settings:[{code_id:code.id,account_id:code.ownerId,form:null,booking:{enabled:false,url:book,label:"Book"},payment:{url:secret}}],link_checks:[]});
const pauses:string[]=[];
stubImports({
 "@/modules/core/server":{serviceSupabase:()=>db,optionalEnv:(key:string)=>key==="WEB_RISK_API_KEY"?"test":undefined},
 "@/modules/codes/server":{listWorkingPageIds:async(after:string|null)=>after?[]:[code.id],getCodeById:async()=>code,listWorkingLinkCodes:async()=>[]},
 "./booking.ts":{publicBooking:async()=>null},
 "./moderation.ts":{pauseCode:async({codeId}:{codeId:string})=>{pauses.push(codeId);return {ok:true};}},
 "./reports.ts":{countOpenReports:async()=>({open:0,overdue:0})},
 "./notify.ts":{adminAlertEmail:()=>"admin@example.com",fill:()=>"",sendEmail:async()=>{},siteOrigin:()=>"https://example.com"},
});
const {listPageLinks}=await import("./server/repository.ts");
stubImports({"@/modules/pages/server":{listPageLinks}});
const {screenDestination}=await import("../safety/server/screen.ts");
const {runDailySafetyJob}=await import("../safety/server/recheck.ts");
test("daily recheck includes inactive payment, booking, news and kept URL, and never logs payment token",async(t)=>{
 const urls:string[]=[];
 t.mock.method(globalThis,"fetch",async(url:string)=>{
  const checked=new URL(url).searchParams.get("uri")!;urls.push(checked);
  return Response.json(checked===secret?{threat:{threatTypes:["SOCIAL_ENGINEERING"]}}:{});
 });
 const rows=await listPageLinks(null,200);
 assert.deepEqual(new Set(rows.map(r=>r.destination)),new Set([news,book,secret,code.destination]));
 assert.equal(rows.find(r=>r.destination===secret)?.private,true);
 assert.equal((await screenDestination(secret,"edit",code.id,true)).allowed,false);
 const result=await runDailySafetyJob();
 assert.equal(result.paused,1);assert.deepEqual(pauses,[code.id]);assert.ok(urls.includes(secret));
 assert.ok(db.tables.link_checks.some(r=>r.verdict==="unsafe"));
 assert.ok(!JSON.stringify(db.tables.link_checks).includes(secret));
});
