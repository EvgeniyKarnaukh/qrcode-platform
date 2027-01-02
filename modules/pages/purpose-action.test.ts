import {test} from "node:test";
import assert from "node:assert/strict";
import {stubImports} from "../testing.ts";
const {parsePage}=await import("./domain/content.ts");
const {toPurpose}=await import("./domain/purpose.ts");
const code={id:"code",ownerId:"owner",slug:"example",name:"Test",contentType:"url",status:"active",destination:"https://example.com/retained"};
const form={enabled:false,message:true,date:false,sendTo:"owner@example.com"};
const booking={enabled:false,label:"Book",url:"https://example.com/book"};
const payment={url:"https://buy.stripe.com/test_secret"};
const settings={form,booking,payment};
const content=toPurpose(parsePage({name:"Test",button:{label:"Old",url:"https://example.com/old"}}),form,booking,"news");
content.purposes!.news!.text="New";
content.purposes!.news!.until={date:"2099-01-01",timeZone:"UTC"};
let unsafe:string|null=null,allowedPlan=false,writes=0;
const screened:{url:string;privateLink:boolean}[]=[];
stubImports({
 "@/modules/auth/server":{getCurrentUser:async()=>({id:"owner",email:"owner@example.com"})},
 "@/modules/workspaces/server":{getAccountContext:async()=>({accountId:"owner"}),hasPermission:()=>true},
 "@/modules/codes/server":{getCodeById:async()=>code,switchOwnedCodeToPage:async()=>false,saveOwnedCodePurpose:async()=>{writes++;return "version";},switchOwnedCodePurpose:async()=>{writes++;return "version";}},
 "@/modules/pages/server":{editorBooking:async()=>booking,saveOwnedPage:async()=>null,savePageAndForm:async()=>null,pageFormsEnabled:()=>true,prepareConfirmation:async()=>null,sendFormConfirmation:async()=>false,savePageAndBooking:async()=>null,pagePurposeSettings:async()=>settings,getEditablePage:async()=>({content,version:"version"})},
 "@/modules/entitlements/server":{getEntitlements:async()=>({})},
 "@/modules/entitlements":{can:()=>allowedPlan},
 "@/modules/connections/server":{connectionsEnabled:()=>true,calendarSummary:async()=>null},
 "@/modules/safety/server":{screenDestination:async(url:string,_context:string,_id:string,privateLink=false)=>{screened.push({url,privateLink});return {allowed:url!==unsafe};}},
 "next/cache":{revalidatePath:()=>{}},
});
const {savePurpose}=await import("@/app/[lang]/dashboard/codes/[id]/page-actions");
test("save action screens every retained destination, denies bad links before writing and only gates enabled tools",async()=>{
 for(const bad of [content.button!.url,booking.url,payment.url,code.destination]){
  unsafe=bad;assert.deepEqual(await savePurpose(code.id,null,content),{error:"unsafe",issues:{purposes:"invalid"}});assert.equal(writes,0);
 }
 unsafe=null;screened.length=0;
 assert.ok("version" in await savePurpose(code.id,null,content));assert.equal(writes,1);
 assert.ok(screened.some(v=>v.url===payment.url&&v.privateLink));
 const formPage=toPurpose(content,form,booking,"form");
 assert.ok("error" in await savePurpose(code.id,null,formPage));assert.equal(writes,1);
 allowedPlan=true;assert.ok("version" in await savePurpose(code.id,null,formPage));assert.equal(writes,2);
 const payPage=toPurpose(content,form,booking,"pay");payPage.purposes!.pay!.title="Membership";
 allowedPlan=false;assert.ok("version" in await savePurpose(code.id,null,payPage));assert.equal(writes,3);
 assert.ok("error" in await savePurpose(code.id,null,payPage,undefined,undefined,{url:"https://buy.stripe.com.evil.example/fake"}));assert.equal(writes,3);
});
