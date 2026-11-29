import { test } from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { createMatrix, QUIET_ZONE, type QrMatrix } from "./matrix.ts";
import { matrixToSvg } from "./svg.ts";
import { contrastRatio, getColorIssue } from "./contrast.ts";
import { buildContactPayload, buildWhatsAppPayload, buildWifiPayload } from "./payload.ts";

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

test("Wi-Fi payload escapes special characters and scans", () => {
  const result = buildWifiPayload({ ssid: 'Cafe;Guest', password: 'pa:ss"word', security: "WPA", hidden: false });
  assert.deepEqual(result, { ok: true, text: 'WIFI:T:WPA;S:Cafe\\;Guest;P:pa\\:ss\\"word;;' });
  if (result.ok) assert.equal(decode(createMatrix(result.text)), result.text);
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
      "ORG:Byrne\\, Sons\; Co",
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
