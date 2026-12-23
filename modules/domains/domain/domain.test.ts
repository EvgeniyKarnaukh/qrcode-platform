import { test } from "node:test";
import assert from "node:assert/strict";
import { cnamePointsTo, parseHostname } from "./domain.ts";

test("people may paste a hostname in any usual form", () => {
  for (const input of ["go.brand.com", " GO.Brand.com ", "https://go.brand.com/", "http://go.brand.com/x?y=1", "go.brand.com."]) {
    assert.deepEqual(parseHostname(input), { ok: true, hostname: "go.brand.com" }, input);
  }
  assert.deepEqual(parseHostname("qr.кафе.com"), { ok: true, hostname: "qr.xn--80akn5b.com" });
});

test("a bare domain is refused with its own reason", () => {
  assert.deepEqual(parseHostname("brand.com"), { ok: false, error: "needsSubdomain" });
});

test("our own domains are refused", () => {
  for (const input of ["ltqr.net", "x.ltqr.net", "a.b.lifetimeqrcode.com"]) {
    assert.deepEqual(parseHostname(input), { ok: false, error: "ourDomain" }, input);
  }
  assert.equal(parseHostname("go.notltqr.net").ok, true);
});

test("things that are not hostnames are refused", () => {
  for (const input of ["", "brand", "go brand.com", "me@go.brand.com", "go_x.brand.com", "-go.brand.com", "192.168.0.1", "[::1]", `${"a".repeat(60)}.brand.com`, null, 5]) {
    assert.deepEqual(parseHostname(input), { ok: false, error: "badHostname" }, String(input));
  }
});

test("only a CNAME to this account's own target proves a domain", () => {
  const target = "abc.customers.ltqr.net";
  const answer = (data: string, type = 5) => ({ Status: 0, Answer: [{ name: "go.brand.com.", type, data }] });
  assert.equal(cnamePointsTo(answer("ABC.customers.ltqr.net."), "go.brand.com", target), true);
  assert.equal(cnamePointsTo(answer("other.customers.ltqr.net."), "go.brand.com", target), false);
  assert.equal(cnamePointsTo(answer("104.16.0.1", 1), "go.brand.com", target), false);
  assert.equal(cnamePointsTo({ Status: 3 }, "go.brand.com", target), false);
});

test("DNS trouble is not an answer", () => {
  assert.equal(cnamePointsTo({ Status: 2 }, "go.brand.com", "x"), null);
  assert.equal(cnamePointsTo(null, "go.brand.com", "x"), null);
});
