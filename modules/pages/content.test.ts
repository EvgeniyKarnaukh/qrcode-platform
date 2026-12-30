import { test } from "node:test";
import assert from "node:assert/strict";
import "../testing.ts";
import type { Hours, Span } from "./domain/content.ts";
const { COLORS, DAYS, parsePage, validatePage } = await import("./domain/content.ts");
const { ART } = await import("./domain/art.ts");
const { openingHours } = await import("./domain/hours.ts");
const { renderPage } = await import("./domain/render.ts");
const { contrastRatio } = await import("@/modules/qr-render");
const { entitlementsFor, can } = await import("@/modules/entitlements");
const { roleCan } = await import("@/modules/workspaces");
const { default: en } = await import("@/messages/page/en");

test("unknown stored fields fall back without losing a working page", () => {
  for (const raw of [null, 27, [], "bad", {color:"__proto__", cover:{kind:"art",id:"constructor"}, v:99}]) {
    const page = parsePage(raw,"Café");
    assert.equal(page.name,"Café"); assert.equal(page.color,"teal");
    assert.deepEqual(page.cover,{kind:"art",id:"plain"}); assert.equal(page.v,1);
  }
  assert.equal(parsePage({name:"Example", future: "value"}).name,"Example");
  assert.equal(parsePage({button:{label:"Visit",url:"javascript:alert(1)"}}).button,null);
  assert.equal(parsePage({button:{label:"Visit",url:"https://trusted.ie@evil.ie"}}).button,null);
});
test("save validation checks limits, contact builders, type, URL and hours", () => {
  const valid = parsePage({name:"Café",button:{label:"Menu",url:"https://example.com"},phone:"+353 1234567",email:"a@example.com"});
  assert.deepEqual(validatePage(valid),{});
  for (const [field,max] of Object.entries({name:60,text:200,note:600,address:200})) {
    assert.equal(validatePage({...valid,[field]:"x".repeat(max+1)})[field as "text"],"too-long");
  }
  assert.equal(validatePage({...valid,name:""}).name,"required");
  assert.equal(validatePage({...valid,v:2}).v,"invalid");
  assert.equal(validatePage({...valid,color:"red"}).color,"invalid");
  assert.equal(validatePage({...valid,cover:{kind:"art",id:"?"}}).cover,"invalid");
  assert.equal(validatePage({...valid,logo:{kind:"file",file:"../../secret"}}).logo,"invalid");
  assert.equal(validatePage({...valid,button:{label:"x".repeat(31),url:"https://example.com"}}).button,"too-long");
  for (const url of ["http://example.com","javascript:alert(1)","https://u@evil.com","https://example.com/"+"x".repeat(2048)]) {
    assert.equal(validatePage({...valid,button:{label:"Visit",url}}).button,"invalid");
  }
  assert.equal(validatePage({...valid,phone:"x123"}).phone,"invalid");
  assert.equal(validatePage({...valid,email:"not mail"}).email,"invalid");
  assert.equal(validatePage({...valid,email:"a?bcc=x@example.com"}).email,"invalid");
  assert.equal(validatePage({...valid,hours:{timeZone:"bad",days:{}}}).hours,"invalid");
  assert.equal(validatePage({...valid,hours:{timeZone:"UTC",days:{...emptyDays(),mon:[{from:"08:00",to:"08:00"}]}}}).hours,"invalid");
  assert.equal(validatePage({...valid,hours:{timeZone:"UTC",days:{...emptyDays(),mon:Array(3).fill({from:"08:00",to:"09:00"})}}}).hours,"invalid");
  assert.equal(validatePage({...valid,show:{contact:"true"}}).show,"invalid");
});
const emptyDays = () => Object.fromEntries(DAYS.map(d=>[d,[] as Span[]])) as Hours["days"];
const schedule:Hours = {timeZone:"Europe/Dublin",days:{...emptyDays(),mon:[{from:"08:00",to:"12:00"},{from:"14:00",to:"17:00"}],fri:[{from:"22:00",to:"02:00"}]}};
const status = (date:string,hours=schedule) => openingHours(hours,new Date(date),"en",en).status;
test("opening status: before, within, between, after, overnight, closed and foreign zone", () => {
  assert.match(status("2026-12-28T07:00Z"),/Opens today at 08:00/);
  assert.match(status("2026-12-28T09:00Z"),/Open today until 12:00/);
  assert.match(status("2026-12-28T13:00Z"),/Opens today at 14:00/);
  assert.match(status("2026-12-28T17:00Z"),/Next opening: Fri, 22:00/);
  assert.match(status("2027-01-02T01:00Z"),/Open today until 02:00/);
  assert.match(status("2027-01-02T03:00Z"),/Next opening: Mon/);
  assert.equal(status("2026-12-28T09:00Z",{timeZone:"UTC",days:emptyDays()}),"Closed");
  assert.match(status("2026-12-28T07:00Z",{...schedule,timeZone:"Europe/Paris"}),/Open today until 12:00/);
});
test("weekday ranges use the same explicit separator in server and browser", () => {
  const hours:Hours={timeZone:"UTC",days:{...emptyDays(),mon:[{from:"08:00",to:"17:00"}]}};
  assert.deepEqual(openingHours(hours,new Date("2026-12-29T12:00Z"),"en",en).rows,[
    {day:"Mon",time:"08:00 to 17:00"},
    {day:"Tue – Sun",time:"Closed"},
  ]);
});
test("opening hours follow local clocks through spring DST", () => {
  const hours:Hours = {timeZone:"Europe/Dublin",days:{...emptyDays(),sun:[{from:"00:30",to:"03:00"}]}};
  assert.match(status("2026-03-29T00:45Z",hours),/Open today until 03:00/);
  assert.match(status("2026-03-29T01:30Z",hours),/Open today until 03:00/);
  assert.match(status("2026-03-29T02:00Z",hours),/Next opening/);
});
test("approved palette contrast and safe replaceable artwork", () => {
  assert.ok(ART.plain.offered);
  for (const [id, art] of Object.entries(ART)) {
    assert.equal(art.id,id);
    assert.ok(Object.hasOwn(COLORS, art.color));
    assert.equal(typeof art.offered,"boolean");
    assert.ok(Buffer.byteLength(art.svg) <= 12 * 1024);
    assert.match(art.svg,/viewBox="0 0 362 190"/);
    assert.doesNotMatch(art.svg,/\b(?:id|class|href|src|on[a-z]+)\s*=|<(?:script|a|foreignObject|image|use|iframe|style)\b|url\s*\(/i);
  }
  for (const [main,tint] of Object.values(COLORS)) {
    assert.ok(contrastRatio("#ffffff",main)>=4.5,main);
    assert.ok(contrastRatio("#0b2a3b",tint)>=7,tint);
  }
});
test("renderer emits one escaped document, no script and no dangerous link", () => {
  const content=parsePage({name:'<script>"Hello"</script>',text:"One\nTwo",note:'<img src=x onerror="x">',button:{label:"click",url:"javascript:alert(1)"}, address:'a&b "C"',phone:"+353 1234567",email:"a@example.com"});
  const result=renderPage({ content, messages:en, lang:"en", slug:"foo", now:new Date(), origin:"https://lifetimeqrcode.com", branded:false });
  assert.equal(result.scriptHash,null);
  assert.match(result.html,/&lt;script&gt;&quot;Hello&quot;&lt;\/script&gt;/);
  assert.match(result.html,/One\nTwo/);
  assert.doesNotMatch(result.html,/<script>|<img src=x|href="javascript:|Made with Lifetime QR Code/);
  assert.match(result.html,/Report this page/);
  assert.match(result.html,/google.com\/maps\/search\/\?api=1&amp;query=a%26b%20%22C%22/);
  assert.ok(Buffer.byteLength(result.html)<40*1024);
});
test("page tools belong only to the appropriate plans and roles", () => {
  for (const feature of ["page_form","page_booking","connections"] as const) {
    assert.equal(can(entitlementsFor("free"),feature),false);
    assert.equal(can(entitlementsFor("business"),feature),true);
    assert.equal(can(entitlementsFor("agency"),feature),true);
  }
  assert.equal(roleCan("viewer","requests.manage"),false);
  assert.equal(roleCan("editor","requests.manage"),true);
  assert.equal(roleCan("editor","connections.manage"),false);
  assert.equal(roleCan("admin","connections.manage"),true);
});

test("main button is hidden without losing its URL, and overlapping hours are rejected",()=>{
  const content=parsePage({name:"Shop",button:{label:"Visit",url:"https://example.com"},show:{button:false}});
  const html=renderPage({content,messages:en,lang:"en",slug:"test",origin:"https://lifetimeqrcode.com",now:new Date(0),branded:true}).html;
  assert.ok(!html.includes("https://example.com"));
  assert.equal(content.button?.url,"https://example.com");
  assert.equal(validatePage({...content,hours:{timeZone:"UTC",days:{...emptyDays(),sun:[{from:"22:00",to:"03:00"}],mon:[{from:"02:00",to:"04:00"}]}}}).hours,"invalid");
});
test("cover and logo use the immutable image endpoint with drawing fallback",()=>{
  const id="a".repeat(64);
  const c=parsePage({name:"Shop",color:"green",cover:{kind:"photo",file:id},logo:{kind:"file",file:id}});
  const html=renderPage({content:c,messages:en,lang:"en",slug:"test",origin:"https://lifetimeqrcode.com",now:new Date(0),branded:true}).html;
  assert.match(html,/data-art="garden"/);
  assert.match(html,/width="1200" height="630" fetchpriority="high"/);
  assert.ok(html.includes("/api/pages/files/"+id));
});

test("booking is private, HTTPS-only, and takes precedence over the main button",()=>{
 const content=parsePage({name:"Garden",button:{label:"Visit",url:"https://example.com"}});
 const props={content,messages:en,lang:"en" as const,slug:"example",now:new Date(),origin:"https://lifetimeqrcode.com",branded:true};
 const booking={enabled:true,label:"Book <now>",url:"https://example.com/book"};
 const {html}=renderPage({...props,booking});
 assert.match(html,/class="button primary"[^>]+data-testid="page-book-link"/);
 assert.ok(html.indexOf("Book &lt;now&gt;")<html.indexOf(">Visit</a>"));
 assert.doesNotMatch(renderPage({...props,booking:{...booking,url:"javascript:alert(1)"}}).html,/page-book-link/);
 assert.doesNotMatch(renderPage(props).html,/page-book-link/);
});
