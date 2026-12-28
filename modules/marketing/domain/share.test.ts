import { test } from "node:test";
import assert from "node:assert/strict";
import { shareInput, shareUrl } from "./share.ts";
test("share links use fixed channels, local public paths and stable campaign labels", () => {
  const link=shareInput("Flyer café Cobh","print","/pricing")!;
  assert.equal(link.campaign,"flyer-cafe-cobh");
  assert.equal(shareUrl(link),"https://lifetimeqrcode.com/pricing?utm_source=print&utm_medium=offline&utm_campaign=flyer-cafe-cobh");
  for (const path of ["//evil.com","https://evil.com","/admin","/de/dashboard","/create?email=a","/a/../b"]) assert.equal(shareInput("One","print",path),null);
  assert.equal(shareInput("One","fb","/"),null);
});
