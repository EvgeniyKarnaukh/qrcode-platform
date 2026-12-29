import test from "node:test";
import assert from "node:assert/strict";
import {defaultForm,emptyRequest,validateRequest,requestSubject} from "./domain/requests.ts";
import {createHash} from "node:crypto";
import "../testing.ts";
const {formScript,formScriptHash,successMarkup}=await import("./domain/form-render.ts");
const {default:t}=await import("@/messages/page/en");
test("contact form validates contact, field sizes and dates; marks only more than two links",()=>{
 const form={...defaultForm("owner@example.com"),date:true},fields={...emptyRequest,name:"A",contact:"a@example.com"};
 assert.equal(validateRequest(fields,form).error,null);
 assert.equal(validateRequest({...fields,contact:"+353 (87) 1234567"},form).contactKind,"phone");
 assert.equal(validateRequest({...fields,contact:"1234"},form).error,"contactInvalid");
 assert.equal(validateRequest({...fields,name:"x".repeat(101)},form).error,"tooLong");
 assert.equal(validateRequest({...fields,message:"x".repeat(2001)},form).error,"tooLong");
 assert.equal(validateRequest({...fields,preferredDate:"2026-02-30"},form).error,"failed");
 assert.equal(validateRequest({...fields,message:"https://a.com https://b.com https://c.com"},form).maybeSpam,true);
 assert.equal(validateRequest({...fields,message:"https://a.com https://b.com"},form).maybeSpam,false);
 assert.equal(validateRequest({...fields,message:"x"},{...form,message:false}).fields.message,"");
});
test("CSP hash exactly matches the first-party script",()=>assert.equal(createHash("sha256").update(formScript).digest("base64"),formScriptHash));
test("subject bounded and HTML treats visitor input as text",()=>{
 assert.equal(requestSubject("New request from {name}","A\nB"),"New request from A B");
 assert.equal(requestSubject("{name}","x".repeat(61)).length,60);
 const html=successMarkup(t,"<script>",{...emptyRequest,contact:"a@example.com",message:"<img src=x onerror=alert(1)>"},"/qr/test");
 assert.ok(!html.includes("<img"));
 assert.ok(html.includes("&lt;img"));
});
