import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRedirectRecord, type RedirectRecord } from "./record.ts";
import { resolveRedirect } from "./resolve.ts";

test("active and archived page codes always resolve to content, not their retained link", () => {
  for (const status of ["active","archived"] as const) {
    const record:RedirectRecord={v:1,codeId:"1",ownerId:"",status,contentType:"page",destination:"https://example.com",updatedAt:"2026-12-28"};
    assert.deepEqual(parseRedirectRecord(record),record);
    assert.deepEqual(resolveRedirect(record),{kind:"content",record});
  }
});
