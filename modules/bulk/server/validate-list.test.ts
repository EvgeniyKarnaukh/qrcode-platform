import { test } from "node:test";
import assert from "node:assert/strict";
import { previewList, validateList, type ValidationDeps } from "./validate-list.ts";

const good: ValidationDeps = {
  issue: url => url.startsWith("http://") ? "not-https" : null,
  url: url => url,
  name: name => name || null,
  unsafe: async () => new Set(),
};
const text = Array.from({ length: 6 }, (_, i) => `Table ${i+1},https://example.com/${i+1}`).join("\n");

test("read-only preview reports actual count, balance and just five rows", async () => {
  let reads = 0;
  const result = await previewList(text, good, async () => { reads++; return 8; });
  assert.equal(reads, 1);
  assert.deepEqual(result, { ok: true, count: 6, balance: 8, rows: Array.from({length:5}, (_,i) => ({name:`Table ${i+1}`,destination:`https://example.com/${i+1}`})) });
});

test("preview and creation validation report the same error outside the displayed rows", async () => {
  const bad = text + "\nBroken,http://example.com";
  const expected = { ok: false, reason: "invalid-rows", problems: [{ line: 7, value:"http://example.com", issue:"not-https" }] };
  assert.deepEqual(await validateList(bad, good), expected);
  assert.deepEqual(await previewList(bad, good, async () => { throw Error("cannot check balance for bad list"); }), expected);
  // A stale successful preview does not authorize creation with altered text.
  assert.equal((await previewList(text, good, async () => 10)).ok, true);
  assert.deepEqual(await validateList(bad, good), expected);
});

test("unsafe URLs and credit shortages fail the preview", async () => {
  assert.deepEqual(await previewList(text, good, async () => 5), {ok:false,reason:"not-enough-credits",balance:5,needed:6});
  const flagged = {...good, unsafe: async () => new Set(["https://example.com/6"])};
  const result = await validateList(text, flagged);
  assert.deepEqual(result,{ok:false,reason:"invalid-rows",problems:[{line:6,value:"https://example.com/6",issue:"unsafe"}]});
  assert.deepEqual(await previewList(text,flagged,async () => 10),result);
});
