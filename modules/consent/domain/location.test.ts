import { test } from "node:test";
import assert from "node:assert/strict";
import { measuredLocation, isPrivatePath } from "./location.ts";
test("measured URL never carries tokens or unrelated query parameters", () => {
  assert.equal(measuredLocation("https://lifetimeqrcode.com/create/done?session_id=cs_test_abc&email=x%40test.com&utm_source=google&gclid=123#secret"),"https://lifetimeqrcode.com/create/done?utm_source=google&gclid=123");
  assert.equal(measuredLocation("https://lifetimeqrcode.com/de/create?next=/dashboard&code=x"),"https://lifetimeqrcode.com/de/create");
  for (const path of ["dashboard/codes/secret","admin","invite/secret","transfer/secret","login","cancel","digest","booking","form-privacy","qr/SECRET"]) {
    for (const prefix of ["","de/"]) {
      assert.equal(isPrivatePath("/"+prefix+path),true);
      assert.equal(measuredLocation("https://lifetimeqrcode.com/"+prefix+path+"?utm_source=x"),"https://lifetimeqrcode.com/");
    }
  }
  assert.equal(measuredLocation("https://checkout.stripe.com/c/pay/cs_secret"),"https://checkout.stripe.com/");
  assert.equal(measuredLocation("https://lifetimeqrcode.com/dash%62oard"),"https://lifetimeqrcode.com/");
  assert.equal(measuredLocation("garbage"),"");
});
