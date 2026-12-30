import {test} from "node:test";
import assert from "node:assert/strict";
import {makeStamp,verifyStamp,senderHash,confirmationToken,verifyConfirmation} from "./stamp.ts";
import {validateRequest,defaultForm,requestSubject} from "./requests.ts";
test("stamps are signed, slug-bound, expire and require two seconds",()=>{
 const now=Date.now(),s=makeStamp("test","slug",now);
 assert.equal(verifyStamp("test","slug",s,now+1999),false);
 assert.equal(verifyStamp("test","slug",s,now+2000),true);
 assert.equal(verifyStamp("test","slug",s,now+86400001),false);
 assert.equal(verifyStamp("test","other",s,now+3000),false);
 assert.equal(verifyStamp("other","slug",s,now+3000),false);
 assert.notEqual(senderHash("test","127.0.0.1",new Date(0)),senderHash("test","127.0.0.1",new Date(86400000)));
 const id="a".repeat(36),c=confirmationToken("test",id);
 assert.equal(verifyConfirmation("test",c),id);
 assert.equal(verifyConfirmation("other",c),null);
});
test("request validation and safe email subject",()=>{
 const form={...defaultForm(),date:true};const r={name:"<img src=x>",contact:"+353 1234567",message:"https://a.com https://b.com https://c.com",preferredDate:"2026-12-30"};
 assert.equal(validateRequest(r,form).error,null);
 assert.equal(validateRequest(r,form).maybeSpam,true);
 assert.equal(validateRequest({...r,contact:"x"},form).error,"contactInvalid");
 assert.equal(validateRequest({...r,name:"x".repeat(101)},form).error,"tooLong");
 assert.equal(validateRequest({...r,preferredDate:"2026-02-31"},form).error,"failed");
 assert.equal(validateRequest(r,{...form,message:false}).fields.message,"");
 assert.equal(requestSubject("New request from {name}","A\nB"),"New request from A B");
});
test("retention cut-offs keep inside the promised maximums",async()=>{
 const {retentionCutoffs}=await import("./requests.ts");
 const now=new Date("2026-12-30T03:50:00Z"),c=retentionCutoffs(now);
 assert.equal(c.requestsExpiringBy,"2026-12-31T03:50:00.000Z");
 assert.equal(c.senderBefore,"2026-12-29T04:50:00.000Z");
 assert.equal(c.limitsBefore,"2026-12-29T03:50:00.000Z");
 assert.equal(c.now,now.toISOString());
});
