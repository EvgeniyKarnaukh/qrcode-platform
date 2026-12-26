import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { codeRow, FakeDb, stubImports } from "./testing.ts";

/** C-30: the page of one code reads that code only through its owner. */

const db = new FakeDb({});
stubImports({
  "@/modules/core/server": { serviceSupabase: () => db, alertOps: async () => {} },
  "@/modules/files/server": { storeDesign: async (style: unknown) => style },
  "@/modules/redirect/server": {
    isEdgeConfigured: () => false, stampEdgeHealth: async () => true,
    listEdgeRecords: async () => new Map(), writeRedirectRecords: async () => ({ ok: true }),
  },
});
const { getOrganizedCode } = await import("./codes/server/organization.ts");

const link = (owner_id: string, kind: "folder" | "tag", label_id: string, name: string) =>
  ({ owner_id, code_id: "code", kind, label_id, code_labels: { name } });

beforeEach(() => {
  db.tables = {
    codes: [codeRow({ name: "Table menu" })],
    code_label_links: [link("buyer", "tag", "t2", "Summer"), link("buyer", "folder", "f1", "Café"), link("buyer", "tag", "t1", "Printed"), link("other", "tag", "t9", "Not yours")],
  };
});

test("the owner reads the code with its own folder and tags", async () => {
  const code = await getOrganizedCode("buyer", "code");
  assert.equal(code?.name, "Table menu");
  assert.equal(code?.folderName, "Café");
  assert.deepEqual(code?.tagNames, ["Printed", "Summer"]);
});

test("a foreign or unknown id returns nothing", async () => {
  assert.equal(await getOrganizedCode("other", "code"), null);
  assert.equal(await getOrganizedCode("buyer", "missing"), null);
});

test("a code that is not paid yet has no page", async () => {
  db.tables.codes = [codeRow({ status: "pending_payment" })];
  assert.equal(await getOrganizedCode("buyer", "code"), null);
});
