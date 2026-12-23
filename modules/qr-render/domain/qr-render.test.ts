import { test } from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { createMatrix, fitsInCode, QUIET_ZONE, type QrMatrix } from "./matrix.ts";
import { matrixToSvg } from "./svg.ts";
import { contrastRatio, getColorIssue } from "./contrast.ts";
import {
  buildContactPayload,
  buildEmailPayload,
  buildLocationPayload,
  buildPhonePayload,
  buildSmsPayload,
  buildTextPayload,
  buildWhatsAppPayload,
  buildWifiPayload,
} from "./payload.ts";

/** Rasterises a matrix the way the PNG download does and reads it back with a real decoder. */
function decode(matrix: QrMatrix): string | null {
  const scale = 8;
  const side = (matrix.size + QUIET_ZONE * 2) * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const mx = Math.floor(x / scale) - QUIET_ZONE;
      const my = Math.floor(y / scale) - QUIET_ZONE;
      if (matrix.modules[my]?.[mx]) {
        const i = (y * side + x) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
      }
    }
  }
  return jsQR(pixels, side, side)?.data ?? null;
}

test("a website code scans back to the same link", () => {
  const url = "https://yourcafe.com/menu?table=12";
  assert.equal(decode(createMatrix(url)), url);
});

test("non-Latin text survives as UTF-8", () => {
  const text = "Кафе «Ромашка», меню";
  assert.equal(decode(createMatrix(text)), text);
});

test("the length limit follows the correction level, so a longer text never reaches the encoder", () => {
  for (const [ecc, max] of [["L", 2953], ["M", 2331], ["Q", 1663], ["H", 1273]] as const) {
    const longest = "я".repeat((max - 1) / 2) + "a";
    assert.ok(fitsInCode(longest, ecc));
    assert.doesNotThrow(() => createMatrix(longest, ecc));
    assert.ok(!fitsInCode(`${longest}a`, ecc));
    assert.throws(() => createMatrix(`${longest}a`, ecc));
  }
});

test("Wi-Fi payload escapes special characters and scans", () => {
  const result = buildWifiPayload({ ssid: 'Cafe;Guest', password: 'pa:ss"word', security: "WPA", hidden: false });
  assert.deepEqual(result, { ok: true, text: 'WIFI:T:WPA;S:Cafe\\;Guest;P:pa\\:ss\\"word;;' });
  if (result.ok) assert.equal(decode(createMatrix(result.text)), result.text);
});

test("Wi-Fi payload escapes a backslash too, so a name ending in one keeps its password", () => {
  const result = buildWifiPayload({ ssid: "Home\\", password: "password1", security: "WPA", hidden: false });
  assert.deepEqual(result, { ok: true, text: "WIFI:T:WPA;S:Home\\\\;P:password1;;" });
});

test("Wi-Fi checks name and password", () => {
  const base = { ssid: "Cafe", password: "", security: "WPA" as const, hidden: false };
  assert.deepEqual(buildWifiPayload({ ...base, ssid: " " }), { ok: false, issue: "ssid-empty" });
  assert.deepEqual(buildWifiPayload(base), { ok: false, issue: "password-empty" });
  assert.deepEqual(buildWifiPayload({ ...base, password: "short" }), { ok: false, issue: "password-too-short" });
  assert.deepEqual(buildWifiPayload({ ...base, security: "nopass", hidden: true }), {
    ok: true,
    text: "WIFI:T:nopass;S:Cafe;H:true;;",
  });
});

test("contact card is a valid vCard 3.0", () => {
  const result = buildContactPayload({
    firstName: "Anna",
    lastName: "Byrne",
    phone: "+353 87 123 4567",
    email: "anna@example.ie",
    company: "Byrne, Sons; Co",
    website: "example.ie",
  });
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.equal(
    result.text,
    [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Byrne;Anna;;;",
      "FN:Anna Byrne",
      "ORG:Byrne\\, Sons\\; Co",
      "TEL;TYPE=CELL:+353871234567",
      "EMAIL:anna@example.ie",
      "URL:https://example.ie",
      "END:VCARD",
    ].join("\r\n"),
  );
  assert.equal(decode(createMatrix(result.text)), result.text);
});

test("contact card needs something and checks the email", () => {
  const empty = { firstName: "", lastName: "", phone: "", email: "", company: "", website: "" };
  assert.deepEqual(buildContactPayload(empty), { ok: false, issue: "contact-empty" });
  assert.deepEqual(buildContactPayload({ ...empty, email: "anna@" }), { ok: false, issue: "email-invalid" });
});

test("WhatsApp link uses digits only and encodes the message", () => {
  assert.deepEqual(buildWhatsAppPayload({ phone: "+353 (87) 123-4567", message: "Hi! Table 4?" }), {
    ok: true,
    text: "https://wa.me/353871234567?text=Hi!%20Table%204%3F",
  });
  assert.deepEqual(buildWhatsAppPayload({ phone: "0035387 1234567", message: "" }), {
    ok: true,
    text: "https://wa.me/353871234567",
  });
  assert.deepEqual(buildWhatsAppPayload({ phone: "123", message: "" }), { ok: false, issue: "phone-invalid" });
});

test("SVG has a quiet zone and falls back to safe colours", () => {
  const matrix = createMatrix("https://example.com");
  const svg = matrixToSvg(matrix, { foreground: "red", background: "#FFFFFF" });
  const side = matrix.size + QUIET_ZONE * 2;
  assert.match(svg, new RegExp(`viewBox="0 0 ${side} ${side}"`));
  assert.match(svg, /fill="#141B2B"/);
});

test("colour checks catch unscannable combinations", () => {
  assert.ok(contrastRatio("#000000", "#FFFFFF") > 20);
  assert.equal(getColorIssue("#141B2B", "#FFFFFF"), null);
  assert.equal(getColorIssue("#BBBBBB", "#FFFFFF"), "low-contrast");
  assert.equal(getColorIssue("#FFFFFF", "#141B2B"), "inverted");
});

test("text code keeps the text exactly, line breaks included", () => {
  assert.deepEqual(buildTextPayload("  "), { ok: false, issue: "text-empty" });
  const result = buildTextPayload("Door code 4512\nFloor 2");
  assert.deepEqual(result, { ok: true, text: "Door code 4512\nFloor 2" });
  if (result.ok) assert.equal(decode(createMatrix(result.text)), result.text);
});

test("email code is a mailto link with encoded subject and body", () => {
  assert.deepEqual(buildEmailPayload({ to: "", subject: "", body: "" }), { ok: false, issue: "email-empty" });
  assert.deepEqual(buildEmailPayload({ to: "anna@", subject: "", body: "" }), { ok: false, issue: "email-invalid" });
  const result = buildEmailPayload({ to: "anna@example.ie", subject: "Table for 2 & more", body: "Hi,\nFriday?" });
  assert.deepEqual(result, {
    ok: true,
    text: "mailto:anna@example.ie?subject=Table%20for%202%20%26%20more&body=Hi%2C%0D%0AFriday%3F",
  });
  if (result.ok) assert.equal(decode(createMatrix(result.text)), result.text);
});

test("phone code is a tel link with digits only", () => {
  assert.deepEqual(buildPhonePayload({ phone: "+353 (87) 123-4567" }), { ok: true, text: "tel:+353871234567" });
  assert.deepEqual(buildPhonePayload({ phone: "12" }), { ok: false, issue: "phone-invalid" });
});

test("SMS code opens messages with number and text", () => {
  assert.deepEqual(buildSmsPayload({ phone: "+44 7700 900123", message: " STOP " }), {
    ok: true,
    text: "SMSTO:+447700900123:STOP",
  });
  assert.deepEqual(buildSmsPayload({ phone: "50505", message: "" }), { ok: true, text: "SMSTO:50505" });
  assert.deepEqual(buildSmsPayload({ phone: "", message: "Hi" }), { ok: false, issue: "phone-invalid" });
});

test("location code accepts a pasted pair or two fields and opens a maps link", () => {
  const expected = { ok: true, text: "https://www.google.com/maps/search/?api=1&query=53.349805,-6.26031" };
  assert.deepEqual(buildLocationPayload({ latitude: "53.3498053, -6.2603097", longitude: "" }), expected);
  assert.deepEqual(buildLocationPayload({ latitude: "53,3498053", longitude: "-6,2603097" }), expected);
  assert.deepEqual(buildLocationPayload({ latitude: "91", longitude: "0" }), { ok: false, issue: "latitude-invalid" });
  assert.deepEqual(buildLocationPayload({ latitude: "10", longitude: "abc" }), { ok: false, issue: "longitude-invalid" });
  if (expected.ok) assert.equal(decode(createMatrix(expected.text)), expected.text);
});
