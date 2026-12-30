import {test} from "node:test";
import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {connectionKey,encryptSecret,decryptSecret} from "./crypto.ts";
import {nextAttempt,deliveryResult,requestEvent} from "./delivery.ts";
test("encryption is randomized, authenticated and bound to connection",()=>{
 const key=randomBytes(32), id="connection", a=encryptSecret(key,id,"secret"), b=encryptSecret(key,id,"secret");
 assert.notEqual(a,b);assert.equal(decryptSecret(key,id,a),"secret");
 assert.deepEqual(connectionKey(key.toString("base64")),key);assert.equal(connectionKey("bad"),null);
 assert.throws(()=>decryptSecret(randomBytes(32),id,a));assert.throws(()=>decryptSecret(key,"other",a));
 const parts=a.split(".");parts[2]=Buffer.from("changed").toString("base64url");assert.throws(()=>decryptSecret(key,id,parts.join(".")));
});
test("five tries, exact retry intervals and broken authorization",()=>{
 const now=new Date("2026-01-01T00:00:00Z");
 assert.deepEqual([1,2,3,4].map(n=>(Date.parse(nextAttempt(n,now)!)-now.getTime())/60000),[10,60,360,1440]);
 assert.equal(nextAttempt(5,now),null);assert.equal(deliveryResult(401),"broken");assert.equal(deliveryResult(410),"retry");assert.equal(deliveryResult(200),"sent");
 const event=requestEvent({id:"a",created_at:now.toISOString(),slug:"slug",page_name:"page",code_name:"code",name:"N",contact:"n@example.com",contact_kind:"email",message:"",preferred_date:null});
 assert.equal(event.data.email,"n@example.com");assert.equal(event.data.phone,null);assert.equal(event.data.request_id,"a");
});
