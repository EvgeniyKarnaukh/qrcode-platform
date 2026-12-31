import {test} from "node:test";
import assert from "node:assert/strict";
import {calendarClient,calendarAuthorization,type CalendarHttp} from "./calendar-api.ts";
const secret={access:"fake",refresh:"fake",expires:Date.now()+3600000},start="2026-12-30T10:00:00.000Z",end="2026-12-30T10:30:00.000Z",id="a1234567-0000-4000-8000-0123456789ab";
test("Google owned calendars, busy data only, no invitations",async()=>{
 const http:CalendarHttp=async(u,m,_h,b)=>{if(u.pathname.endsWith("/calendarList")){assert.equal(u.searchParams.get("minAccessRole"),"owner");return {status:200,data:{items:[{id:"owned",summary:"Calendar",accessRole:"owner"},{id:"other",summary:"Other",accessRole:"reader"}]}};}
 if(u.pathname.endsWith("/freeBusy")){assert.deepEqual(JSON.parse(b!),{timeMin:start,timeMax:end,items:[{id:"owned"}]});return {status:200,data:{calendars:{owned:{busy:[{start,end,summary:"NEVER_RETURN"}]}}}};}
 assert.equal(m,"POST");assert.equal(u.searchParams.get("sendUpdates"),"none");const d=JSON.parse(b!);assert.equal(d.id,id.replaceAll("-",""));assert.ok(!("attendees" in d));return {status:200,data:{id:d.id}};};
 const c=calendarClient("google",secret,http);assert.equal((await c.calendars()).length,1);assert.deepEqual(await c.busy("owned",start,end),[{start,end}]);assert.equal(await c.create("owned",id,"Visit",start,end),id.replaceAll("-",""));const a=calendarAuthorization("google","https://example.com","state","verifier");assert.ok(a.searchParams.get("scope")?.includes("calendar.events.owned"));assert.equal(a.searchParams.get("code_challenge_method"),"S256");
});
test("Outlook selects start/end/showAs only and creates without guests",async()=>{
 const http:CalendarHttp=async(u,m,_h,b)=>{if(m==="GET"){assert.equal(u.searchParams.get("$select"),"start,end,showAs");return {status:200,data:{value:[{start:{dateTime:start,timeZone:"UTC"},end:{dateTime:end,timeZone:"UTC"},showAs:"busy",subject:"NEVER_RETURN"},{start:{dateTime:start},end:{dateTime:end},showAs:"free"}]}};}const d=JSON.parse(b!);assert.equal(d.transactionId,id);assert.ok(!("attendees" in d));assert.equal(d.singleValueExtendedProperties[0].value,id);return {status:200,data:{id:"event"}};};
 const c=calendarClient("microsoft",secret,http);assert.deepEqual(await c.busy("owned",start,end),[{start,end}]);assert.equal(await c.create("owned",id,"Visit",start,end),"event");
});
test("Provider errors expose no provider data",async()=>{const c=calendarClient("google",secret,async()=>({status:401,data:{error:"NEVER_RETURN"}}));await assert.rejects(c.busy("owned",start,end),{message:"authorization"});});
