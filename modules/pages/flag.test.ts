import {test} from "node:test";
import assert from "node:assert/strict";
import "../testing.ts";
const {pageFormsEnabled}=await import("./server/flags.ts");
test("a form stays hidden unless explicitly enabled and email configured",()=>{
 const oldFlag=process.env.PAGE_FORMS,oldMail=process.env.RESEND_API_KEY;
 try{
  delete process.env.PAGE_FORMS;process.env.RESEND_API_KEY="re_fake";
  assert.equal(pageFormsEnabled(),false);
  process.env.PAGE_FORMS="on";delete process.env.RESEND_API_KEY;
  assert.equal(pageFormsEnabled(),false);
  process.env.RESEND_API_KEY="re_fake";assert.equal(pageFormsEnabled(),true);
 }finally{
  if(oldFlag===undefined)delete process.env.PAGE_FORMS;else process.env.PAGE_FORMS=oldFlag;
  if(oldMail===undefined)delete process.env.RESEND_API_KEY;else process.env.RESEND_API_KEY=oldMail;
 }
});
