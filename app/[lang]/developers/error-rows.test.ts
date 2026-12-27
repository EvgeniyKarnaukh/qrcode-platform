import { test } from "node:test";
import assert from "node:assert/strict";
import { errorRows } from "./error-rows.ts";
// Node's native TypeScript test runner does not resolve tsconfig aliases;
// read the public module entry point (not its private domain files).
import { API_ERRORS } from "../../../modules/api/index.ts";

test("documentation includes every API code and matching HTTP status, including both 409s", () => {
  const rows = errorRows(API_ERRORS);
  assert.equal(rows.length, Object.keys(API_ERRORS).length);
  assert.deepEqual(Object.fromEntries(rows.map(row => [row.code, row.status])),
    Object.fromEntries(Object.entries(API_ERRORS).map(([code, error]) => [code, error.status])));
  assert.deepEqual(rows.map(row => row.status), rows.map(row => row.status).sort((a, b) => a - b));
});
