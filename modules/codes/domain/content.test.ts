import { test } from "node:test";
import assert from "node:assert/strict";
import { hostedContentFor } from "./content.ts";

// Stored texts exactly as the qr-render payload builders write them.

test("Wi-Fi text reads back with escaped characters", () => {
  const stored = 'WIFI:T:WPA;S:Café\\;\\"5G\\";P:pa\\:ss\\,word;H:true;;';
  assert.deepEqual(hostedContentFor("wifi", stored), {
    type: "wifi",
    ssid: 'Café;"5G"',
    password: "pa:ss,word",
    security: "WPA",
    hidden: true,
  });
});

test("vCard reads back name, company, phone, email and website", () => {
  const stored = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Byrne;Anna;;;",
    "FN:Anna Byrne",
    "ORG:Byrne\\, Sons\\; Ltd",
    "TEL;TYPE=CELL:+35312345678",
    "EMAIL:anna@x.ie",
    "URL:https://byrne.ie",
    "END:VCARD",
  ].join("\r\n");
  const view = hostedContentFor("vcard", stored);
  assert.equal(view?.type, "vcard");
  if (view?.type !== "vcard") return;
  assert.equal(view.firstName, "Anna");
  assert.equal(view.lastName, "Byrne");
  assert.equal(view.company, "Byrne, Sons; Ltd");
  assert.equal(view.phone, "+35312345678");
  assert.equal(view.email, "anna@x.ie");
  assert.equal(view.website, "https://byrne.ie");
});

test("email, phone and SMS give tappable links", () => {
  const mail = hostedContentFor("email", "mailto:hi@x.ie?subject=Table%204&body=Hello%20there");
  assert.deepEqual(mail && mail.type === "email" ? [mail.to, mail.subject, mail.body] : null, ["hi@x.ie", "Table 4", "Hello there"]);
  assert.deepEqual(hostedContentFor("phone", "tel:+3531234"), {
    type: "phone",
    phone: "+3531234",
    href: "tel:+3531234",
  });
  const sms = hostedContentFor("sms", "SMSTO:+35312345:Book: 2 people");
  assert.equal(sms?.type === "sms" ? sms.message : null, "Book: 2 people");
  assert.equal(sms?.type === "sms" ? sms.href : null, "sms:+35312345?&body=Book%3A%202%20people");
});

test("WhatsApp and location go straight to their HTTPS links; anything else is refused", () => {
  assert.equal(hostedContentFor("whatsapp", "https://wa.me/353871234567")?.type, "whatsapp");
  assert.equal(hostedContentFor("location", "https://www.google.com/maps/search/?api=1&query=53.35,-6.26")?.type, "location");
  assert.equal(hostedContentFor("whatsapp", "https://evil.example/wa"), null);
  assert.equal(hostedContentFor("location", "javascript:alert(1)"), null);
  assert.equal(hostedContentFor("phone", "tel:abc"), null);
  assert.equal(hostedContentFor("text", null), null);
});

test("escaped backslashes and percent signs read back exactly", () => {
  // SSID `Home\` as the builder now writes it: the backslash itself is escaped.
  const wifi = hostedContentFor("wifi", "WIFI:T:WPA;S:Home\\\\;P:password1;;");
  assert.equal(wifi?.type === "wifi" ? wifi.ssid : null, "Home\\");
  assert.equal(wifi?.type === "wifi" ? wifi.password : null, "password1");
  const card = hostedContentFor("vcard", "BEGIN:VCARD\r\nN:O\\;Neil;Sea\\\\n;;;\r\nORG:A\\\\nB\r\nEND:VCARD");
  assert.equal(card?.type === "vcard" ? card.lastName : null, "O;Neil");
  assert.equal(card?.type === "vcard" ? card.firstName : null, "Sea\\n");
  assert.equal(card?.type === "vcard" ? card.company : null, "A\\nB");
  const mail = hostedContentFor("email", "mailto:a%zz@b.c");
  assert.equal(mail?.type === "email" ? mail.to : null, "a%zz@b.c");
});
