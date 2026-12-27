import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesHelp } from "./search.ts";

test("help search matches from the first letter, in both title and summary", () => {
  const article = { title: "Print a QR code", summary: "Prepare a poster" };
  for (const query of ["p", "PRINT", "  poster ", ""]) assert.ok(matchesHelp(article, query));
  assert.ok(!matchesHelp(article, "print a QR code prepare"));
  assert.ok(!matchesHelp(article, "unrelated"));
});

test("help search ignores accents, casing and Turkish/Polish letter variants", () => {
  assert.ok(matchesHelp({ title: "Créer", summary: "Étiquettes" }, "CREER"));
  assert.ok(matchesHelp({ title: "Kod QR", summary: "Zmień wygląd" }, "WYGLAD"));
  assert.ok(matchesHelp({ title: "Łącze", summary: "" }, "lacze"));
  assert.ok(matchesHelp({ title: "Yazdırın", summary: "İndirin" }, "YAZDIRIN"));
  assert.ok(matchesHelp({ title: "Yazdırın", summary: "İndirin" }, "indir"));
  assert.ok(matchesHelp({ title: "Як надрукувати", summary: "" }, "ДРУК"));
});
