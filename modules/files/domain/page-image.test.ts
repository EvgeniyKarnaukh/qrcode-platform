import {test} from "node:test";
import assert from "node:assert/strict";
import {inspectPageImage} from "./page-image.ts";
test("reject non-images, oversized uploads, and incorrect dimensions",()=>{
  assert.equal(inspectPageImage(new TextEncoder().encode("not a real JPEG".repeat(5)),"cover"),null);
  assert.equal(inspectPageImage(new Uint8Array(200001),"cover"),null);
  assert.equal(inspectPageImage(new Uint8Array(60001),"logo"),null);
});
