import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSource, sourceFrom, updateSource, SOURCE_MAX_AGE } from "./source.ts";
const url = "https://lifetimeqrcode.com/";
const ref = (host: string) => sourceFrom({url, referrer: "https://" + host + "/path?secret=x"});
test("ordered source rules and validation", () => {
  assert.deepEqual(sourceFrom({ url: url + "?utm_source=%20FACEBOOK%20&utm_medium=SOCIAL&utm_campaign=Test-1&gclid=x", referrer: "https://bing.com" }), { source:"facebook",medium:"social",campaign:"test-1" });
  for (const id of ["gclid","gbraid","wbraid"]) assert.deepEqual(sourceFrom({url:url+"?"+id+"=x",referrer:""}), {source:"google",medium:"cpc",campaign:""});
  for (const host of ["google.ie","www.google.co.uk","bing.com","duckduckgo.com","search.yahoo.com","ecosia.org"]) assert.equal(ref(host).medium,"organic",host);
  for (const host of ["chatgpt.com","chat.openai.com","claude.ai","perplexity.ai","gemini.google.com","copilot.microsoft.com"]) assert.equal(ref(host).medium,"ai",host);
  for (const host of ["facebook.com","instagram.com","tiktok.com","linkedin.com","youtube.com","x.com","t.co","reddit.com","pinterest.com"]) assert.equal(ref(host).medium,"social",host);
  assert.deepEqual(ref("example.org"), {source:"example.org",medium:"referral",campaign:""});
  for (const host of ["lifetimeqrcode.com","www.lifetimeqrcode.com","ltqr.net","checkout.stripe.com","accounts.google.com","login.microsoftonline.com","link.com"]) assert.equal(ref(host).source,"direct");
  for (const source of ["x".repeat(300),"name@example.com","hello world","<script>"]) assert.equal(sourceFrom({url:url+"?utm_source="+encodeURIComponent(source),referrer:""}).source,"direct");
  assert.equal(ref("google.com.evil.example").medium,"referral");
});
test("first remains while latest non-direct source wins; cookie cannot carry arbitrary data", () => {
  const now=Date.now(), first=updateSource(null,ref("bing.com"),now);
  const last=updateSource(first,ref("chatgpt.com"),now+1000);
  assert.deepEqual(last.first,first.first);
  assert.equal(last.last.source,"chatgpt");
  assert.notEqual(updateSource(last,ref("chatgpt.com"),now+2000).last.at,last.last.at);
  assert.deepEqual(updateSource(last,ref("checkout.stripe.com"),now+2000),last);
  const encoded=encodeURIComponent(JSON.stringify(last));
  assert.deepEqual(parseSource(encoded,now+2000),last);
  assert.equal(parseSource(encoded,now+SOURCE_MAX_AGE*1000+1),null);
  for (const bad of ["oops","%","{}",JSON.stringify({...last,last:{...last.last,source:"x".repeat(300)}})]) assert.equal(parseSource(bad,now+2000),null);
});
