import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
// Existing test alias resolver; allows testing the actual unchanged route renderer.
import "../../../modules/testing.ts";
const { hostedPage } = await import("./hosted.ts");
const { hostedContentFor } = await import("@/modules/codes");
const { default: en } = await import("@/messages/hosted/en");

test("ADR 0012: existing hosted HTML stays byte for byte the same", async () => {
  const fixtures = [
    ["text","Hello\nWorld","b61940ef7a3c221dc98194fd199055f283d67fc0a31d223bc08a0939e550b5c9"],
    ["wifi","WIFI:T:WPA;S:Cafe;P:password;;","8483b0f75a386ab8367f47beeb4905234e4b89cb7f5a93b6bebb5f52b3844fdf"],
    ["vcard","BEGIN:VCARD\nVERSION:3.0\nN:Smith;Anna;;;\nEND:VCARD","b900b2a95e3f096458d1c8a9d7af7e86ce77e16b8c45cfc2c022e485126132f2"],
    ["email","mailto:a@example.com?subject=Hello","aae542e512c80ad5841adac59e32c4de0bc4d779415519eca2d9dda0c82efa47"],
    ["phone","tel:+3531234567","0c011492dc19365f6d013a80f032388fa3818a24e478b7555a720087eb5fc5c1"],
    ["sms","SMSTO:+3531234567:Hello","0a9608c730cf46b3d3094b1442d14d98ee8d43b24a0b3da4aa357594e482c75f"],
  ] as const;
  for (const [type,payload,hash] of fixtures) {
    const content=hostedContentFor(type,payload);
    assert.ok(content && content.type !== "whatsapp" && content.type !== "location");
    const html=await hostedPage(content,"golden","Name","en",en).text();
    assert.equal(createHash("sha256").update(html).digest("hex"),hash,type);
  }
});
