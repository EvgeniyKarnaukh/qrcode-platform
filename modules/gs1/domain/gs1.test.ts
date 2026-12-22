import assert from "node:assert/strict";
import { after, before, test } from "node:test";
// GS1's own validator (GS1 Barcode Syntax Engine, published by GS1 AISBL). Tests only.
import { GS1encoder } from "gs1encoder";
import { buildDigitalLink, type DigitalLinkInput } from "./digital-link.ts";
import { gtinCheckDigit, parseGtin } from "./gtin.ts";

let gs1: Awaited<ReturnType<typeof GS1encoder.create>>;
before(async () => {
  gs1 = await GS1encoder.create();
});
after(() => gs1.free());

const base: DigitalLinkInput = { website: "https://brand.example", gtin: "9520123456788", batch: "", serial: "", expiry: "" };

/** Builds the link, and has GS1's engine read it back. Throws if GS1 rejects it. */
function readByGs1(input: Partial<DigitalLinkInput>) {
  const result = buildDigitalLink({ ...base, ...input });
  assert.ok(result.ok, JSON.stringify(result));
  gs1.dataStr = result.url;
  return { url: result.url, ais: gs1.aiDataStr, canonical: gs1.getDLuri(new URL(result.url).origin) };
}

test("the GS1 validator accepts our links and writes them the same way", () => {
  const cases: [Partial<DigitalLinkInput>, string, string][] = [
    [{}, "https://brand.example/01/09520123456788", "(01)09520123456788"],
    [{ batch: "ABC123" }, "https://brand.example/01/09520123456788/10/ABC123", "(01)09520123456788(10)ABC123"],
    [{ serial: "00042" }, "https://brand.example/01/09520123456788/21/00042", "(01)09520123456788(21)00042"],
    [
      { batch: "L/7", serial: "a_b", expiry: "2027-12-31" },
      "https://brand.example/01/09520123456788/10/L%2F7/21/a_b?17=271231",
      "(01)09520123456788(10)L/7(21)a_b(17)271231",
    ],
  ];
  for (const [input, url, ais] of cases) {
    const read = readByGs1(input);
    assert.equal(read.url, url);
    assert.equal(read.ais, ais);
    assert.equal(read.canonical, url);
  }
});

test("every character GS1 allows in a batch or serial number survives the link", () => {
  const all = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!"%&'()*+,-./:;<=>?_`;
  assert.equal(all.length, 82);
  for (const ch of all) {
    const value = `x${ch}1`;
    const { url, canonical } = readByGs1({ batch: value, serial: value });
    assert.equal(canonical, url, ch);
    const [, , , , batch, , serial] = new URL(url).pathname.split("/");
    assert.equal(decodeURIComponent(batch), value);
    assert.equal(decodeURIComponent(serial), value);
  }
});

test("GTIN-8, 12, 13 and 14 become 14 digits; spaces and hyphens are ignored", () => {
  for (const [typed, gtin14] of [
    ["9520 1234 56788", "09520123456788"],
    ["09520123456788", "09520123456788"],
    ["6-14141-00001-2", "00614141000012"],
    ["96385074", "00000096385074"],
    ["00000096385074", "00000096385074"],
    ["19520123456785", "19520123456785"],
  ]) {
    assert.deepEqual(parseGtin(typed), { ok: true, gtin14 }, typed);
    readByGs1({ gtin: typed });
  }
});

test("our check digit agrees with GS1 for every last digit", () => {
  for (const body of ["952012345678", "50012345678", "9638507", "1952012345678"]) {
    for (let digit = 0; digit < 10; digit++) {
      const gtin = `${body}${digit}`;
      let accepted = true;
      try {
        gs1.dataStr = `https://brand.example/01/${gtin.padStart(14, "0")}`;
      } catch {
        accepted = false;
      }
      assert.equal(gtinCheckDigit(body) === digit, accepted, gtin);
    }
  }
});

test("wrong product numbers are refused with a reason", () => {
  assert.deepEqual(parseGtin(" "), { ok: false, issue: "gtin-empty" });
  for (const value of ["123", "952012345678a", "123456789", "095201234567881"]) {
    assert.deepEqual(parseGtin(value), { ok: false, issue: "gtin-length" }, value);
  }
  assert.deepEqual(parseGtin("9520123456789"), { ok: false, issue: "gtin-check-digit" });
  // In-store, company-internal and coupon numbers.
  for (const body of ["200000000001", "020000000001", "040000000001", "990000000001", "980000000001", "2000001", "0000001", "000000000000"]) {
    const value = `${body}${gtinCheckDigit(body)}`;
    assert.deepEqual(parseGtin(value), { ok: false, issue: "gtin-restricted" }, value);
  }
});

test("only a bare https domain is accepted", () => {
  const issue = (website: string) => {
    const result = buildDigitalLink({ ...base, website });
    return result.ok ? result.url : result.issue;
  };
  assert.equal(issue(""), "website-empty");
  for (const bad of ["http://brand.example", "https://brand.example/shop", "https://brand.example/?a=1", "https://brand.example/#a", "nonsense"]) {
    assert.equal(issue(bad), "website-not-domain", bad);
  }
  assert.equal(issue("https://Brand.Example/"), "https://brand.example/01/09520123456788");
});

test("bad batch, serial and date values are refused", () => {
  const issue = (input: Partial<DigitalLinkInput>) => {
    const result = buildDigitalLink({ ...base, ...input });
    return result.ok ? null : result.issue;
  };
  for (const bad of ["a b", "é", "a".repeat(21), ".", "..", "a#b"]) {
    assert.equal(issue({ batch: bad }), "batch-invalid", bad);
    assert.equal(issue({ serial: bad }), "serial-invalid", bad);
  }
  for (const bad of ["2027-02-30", "2027-13-01", "31.12.2027", "1999-01-01"]) {
    assert.equal(issue({ expiry: bad }), "expiry-invalid", bad);
  }
});
