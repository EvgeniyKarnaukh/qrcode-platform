import {test} from "node:test";
import assert from "node:assert/strict";
import {bookingGoogleUrl,bookingIcs,bookingWhen} from "./booking-visit.ts";
test("ICS UTC, stable UID, folded Unicode, escaped line breaks",()=>{const r={id:"visit",time_zone:"Europe/Dublin",starts_at:"2026-07-01T10:00:00.000Z",ends_at:"2026-07-01T10:30:00.000Z",page_name:"Name\rATTENDEE:bad",service:{name:"é".repeat(80)},place:"a,b;c"};const ics=bookingIcs(r);assert.ok(ics.includes("DTSTART:20260701T100000Z"));assert.ok(ics.includes("UID:visit@lifetimeqrcode.com"));assert.ok(!ics.includes("\r\nATTENDEE"));assert.ok(ics.includes("LOCATION:a\\,b\\;c"));for(const line of ics.split("\r\n"))assert.ok(Buffer.byteLength(line)<=75);assert.ok(bookingWhen(r,"en").includes("11:00"));});
test("Google link carries the visit in UTC and only what the visitor already sees",()=>{
 const r={id:"visit",time_zone:"Europe/Dublin",starts_at:"2026-07-01T10:00:00.000Z",ends_at:"2026-07-01T10:30:00+00:00",page_name:"Salon & Spa",service:{name:"Cut"},place:""},u=new URL(bookingGoogleUrl(r));
 assert.equal(u.origin,"https://calendar.google.com");assert.equal(u.searchParams.get("text"),"Salon & Spa — Cut");assert.equal(u.searchParams.get("dates"),"20260701T100000Z/20260701T103000Z");
 assert.deepEqual([...u.searchParams.keys()],["action","text","dates"]);assert.equal(new URL(bookingGoogleUrl({...r,place:"Main St 1"})).searchParams.get("location"),"Main St 1");
});
