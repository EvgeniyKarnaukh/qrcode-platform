import {test} from "node:test";
import assert from "node:assert/strict";
import {freeSlots} from "./slots.ts";
import {calendarSettingsIssue,defaultCalendarSettings} from "./calendar.ts";
function fixture(zone:string,from:string,day:"sun"|"mon",start:string,end:string){const s=defaultCalendarSettings("",zone);for(const d of Object.keys(s.hours) as (keyof typeof s.hours)[])s.hours[d]=[];s.hours[day]=[{from:start,to:end}];return {...s,from,now:new Date(from+"T00:00:00Z"),noticeMinutes:0,aheadDays:1,days:2,service:{minutes:30},bookings:[],busy:[]};}
test("Dublin spring skips nonexistent wall times",()=>{const r=freeSlots(fixture("Europe/Dublin","2026-03-29","sun","00:00","04:00"));assert.equal(r[0].starts.length,11);});
test("New York autumn includes both repeated times",()=>{const r=freeSlots(fixture("America/New_York","2026-11-01","sun","00:00","03:00"));assert.ok(r[0].starts.includes("2026-11-01T05:00:00.000Z"));assert.ok(r[0].starts.includes("2026-11-01T06:00:00.000Z"));});
test("break, all-day busy, overnight, long service",()=>{const i=fixture("UTC","2026-12-28","mon","09:00","11:00");assert.deepEqual(freeSlots({...i,breakMinutes:15,busy:[{start:"2026-12-28T10:00:00Z",end:"2026-12-28T10:30:00Z"}]})[0].starts,["2026-12-28T09:00:00.000Z","2026-12-28T09:15:00.000Z"]);assert.equal(freeSlots({...i,busy:[{start:"2026-12-28T00:00:00Z",end:"2026-12-29T00:00:00Z"}]})[0].starts.length,0);assert.equal(freeSlots({...i,service:{minutes:180}})[0].starts.length,0);assert.ok(freeSlots(fixture("UTC","2026-12-28","mon","22:00","02:00"))[1].starts.includes("2026-12-29T00:30:00.000Z"));});
test("settings say what is missing before they can be saved",()=>{
 const service={id:"a",name:"Consultation",minutes:30,price:""},s=defaultCalendarSettings("c");
 assert.equal(calendarSettingsIssue(defaultCalendarSettings()),"calendar");
 assert.equal(calendarSettingsIssue(s),"service");
 assert.equal(calendarSettingsIssue({...s,services:[{...service,name:" "}]}),"name");
 assert.equal(calendarSettingsIssue({...s,services:[{...service,minutes:0}]}),"check");
 assert.equal(calendarSettingsIssue({...s,services:[service]}),null);
});
