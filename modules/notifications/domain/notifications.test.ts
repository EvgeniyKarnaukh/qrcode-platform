import { test } from "node:test";
import assert from "node:assert/strict";
import { inflateSync } from "node:zlib";
import { readdirSync, readFileSync } from "node:fs";
import jsQR from "jsqr";
// eslint-disable-next-line no-restricted-imports -- tests read the English dictionary without the @/ alias
import messages from "../../../messages/emails/en.ts";
import { encode } from "uqr";
import { encodeMonochromePng } from "../server/png.ts";
import { renderAuthTemplates } from "./auth.ts";
import { button, escapeHtml, fill, html, paragraph } from "./html.ts";
import { renderPurchaseEmail, type Receipt } from "./purchase.ts";

const seller = {
  name: "Axion Web Studio Limited",
  croNumber: "797850",
  vatNumber: "IE4480705KH",
  address: ["28 Hunters Lane, Hunters Wood", "Ballycullen, Dublin 24", "D24 FN32, Ireland"],
};

const receipt: Receipt = {
  number: "TEST-2026-000007",
  paidAt: "2026-11-29T18:42:00Z",
  livemode: false,
  currency: "eur",
  lines: [{ codes: 1, amount: 2900 }],
  subtotal: 2900,
  discount: 0,
  total: 2900,
  net: 2358,
  vat: 542,
  vatRatePercent: 23,
  buyer: { email: "anna@yourcafe.com", name: "<b>Anna</b>", address: [], country: "IE", taxId: null },
  status: "paid",
};

const common = {
  messages,
  locale: "en",
  siteUrl: "https://lifetimeqrcode.com",
  supportEmail: "help@example.com",
  seller,
  receipt,
  buyerEmail: "anna@yourcafe.com",
  livemode: false,
  receiptUrl: "https://lifetimeqrcode.com/login?next=/dashboard/receipts/1",
  actionUrl: "https://lifetimeqrcode.com/login?next=/dashboard",
};

test("text is escaped once; safe html passes through", () => {
  assert.equal(escapeHtml(`<a href="x">&'`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;");
  assert.equal(html("<i>", paragraph("a & b")).__html.startsWith("&lt;i&gt;<p"), true);
  assert.match(paragraph("a & b").__html, /a &amp; b/);
});

test("fill replaces known placeholders and leaves the rest", () => {
  assert.equal(fill("{count} credits on {email}", { count: 10 }), "10 credits on {email}");
});

test("buttons never link to javascript:", () => {
  assert.match(button("Go", "javascript:alert(1)").__html, /href="#"/);
  assert.match(button("Go", "https://lifetimeqrcode.com").__html, /href="https:\/\/lifetimeqrcode.com"/);
});

test("code purchase email has the link, destination, receipt, VAT and company details", () => {
  const email = renderPurchaseEmail({
    ...common,
    kind: "code",
    code: { name: "Menu", link: "https://ltqr.net/k7m2pq9", destination: "https://yourcafe.com/?a=1&b=2" },
    imageSrc: "cid:qr-k7m2pq9",
  });
  assert.equal(email.subject, "Your permanent QR code is ready: ltqr.net/k7m2pq9");
  for (const part of ["https://ltqr.net/k7m2pq9", "cid:qr-k7m2pq9", "TEST-2026-000007", "€23.58", "€5.42", "€29.00", "IE4480705KH", "797850"]) {
    assert.ok(email.html.includes(part), `html has ${part}`);
  }
  assert.ok(email.html.includes("https://yourcafe.com/?a=1&amp;b=2"));
  assert.ok(email.html.includes("&lt;b&gt;Anna&lt;/b&gt;"), "buyer name is escaped");
  assert.ok(!email.html.includes("<b>Anna</b>"));
  assert.ok(email.html.includes(messages.common.testNotice), "test purchases say so");
  assert.ok(email.text.includes("Total paid: €29.00"));
  assert.ok(email.text.includes("https://yourcafe.com/?a=1&b=2"));
});

test("pack email names the credits and links to bulk create; live receipts have no test notice", () => {
  const email = renderPurchaseEmail({
    ...common,
    kind: "pack",
    credits: 50,
    livemode: true,
    receipt: { ...receipt, livemode: true, lines: [{ codes: 50, amount: 69000 }], subtotal: 69000, total: 69000, net: 56098, vat: 12902 },
  });
  assert.equal(email.subject, "50 code credits are on your account");
  assert.ok(email.html.includes("Pack of 50 permanent QR codes"));
  assert.ok(email.html.includes("€690.00"));
  assert.ok(!email.html.includes(messages.common.testNotice));
});

test("a purchase sold by Link has no VAT receipt of ours, only where to find Link's", () => {
  const code = { name: null, link: "https://ltqr.net/k7m2pq9", destination: "https://yourcafe.com" };
  for (const input of [
    { ...common, receipt: null, withConsentNote: true, kind: "code" as const, code, imageSrc: "cid:x" },
    { ...common, receipt: null, withConsentNote: true, kind: "pack" as const, credits: 10 },
  ]) {
    const email = renderPurchaseEmail(input);
    for (const body of [email.html, email.text]) {
      assert.ok(body.includes("LINK.COM*"));
      assert.ok(body.includes("14-day withdrawal right"));
      assert.ok(body.includes("/dashboard/receipts/1"));
      assert.ok(!body.includes(messages.receipt.numberLabel + ":"));
      assert.ok(!body.includes("Total excl. VAT"));
      assert.ok(!body.includes("VAT invoice"));
    }
  }
});

test("sign-in templates keep Supabase's link placeholder, hold every language and match the committed files", async () => {
  const LOCALES = readdirSync(new URL("../../../messages/emails/", import.meta.url)).filter((f) => /^[a-z]{2}\.ts$/.test(f)).map((f) => f.slice(0, 2));
  assert.equal(LOCALES.length, 10);
  const config = readFileSync(new URL("../../../supabase/config.toml", import.meta.url), "utf8");
  const languages = Object.fromEntries(
    await Promise.all(LOCALES.map(async (locale) => [locale, (await import(`../../../messages/emails/${locale}.ts`)).default])),
  );
  for (const kind of ["magic-link", "confirm-signup"] as const) {
    const { subject, html: rendered } = renderAuthTemplates(kind, {
      messages: languages,
      company: seller,
      siteUrl: "https://lifetimeqrcode.com",
    });
    assert.equal(rendered.split("{{ .ConfirmationURL }}").length - 1, 3, "button, text and link label");
    assert.ok(!rendered.includes("mailto:"), "templates are public: link to the support page, not the address");
    assert.ok(subject.length <= 255, "Supabase refuses a longer subject");
    for (const locale of LOCALES) {
      const title = kind === "magic-link" ? languages[locale].auth.magicLinkSubject : languages[locale].auth.confirmSubject;
      assert.ok(rendered.includes(title), `${kind} email has ${locale}`);
    }
    for (const [file, text] of [[`${kind}.html`, rendered], [`${kind}.subject.txt`, subject]]) {
      if (file.endsWith(".txt")) assert.ok(config.includes(`subject = '''${text}'''`), `copy ${file} into supabase/config.toml`);
      const committed = readFileSync(new URL(`../../../supabase/templates/${file}`, import.meta.url), "utf8");
      assert.equal(committed, text + "\n", `run pnpm emails to refresh supabase/templates/${file}`);
    }
  }
});

/** Reads back our own greyscale PNG and decodes the QR code in it. */
function decodePng(png: Buffer): string | null {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const idat: Buffer[] = [];
  for (let offset = 8; offset < png.length; ) {
    const length = png.readUInt32BE(offset);
    const type = png.toString("ascii", offset + 4, offset + 8);
    if (type === "IDAT") idat.push(png.subarray(offset + 8, offset + 8 + length));
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const v = raw[y * (width + 1) + 1 + x];
      rgba.set([v, v, v, 255], (y * width + x) * 4);
    }
  }
  return jsQR(rgba, width, height)?.data ?? null;
}

test("the PNG attached to the email scans back to the printed short link", () => {
  const text = "HTTPS://LTQR.NET/K7M2PQ9";
  // uqr adds the 4-module quiet zone itself here.
  const pixels = encode(text, { ecc: "Q", border: 4 }).data;
  const png = encodeMonochromePng(pixels, 6);
  assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(decodePng(png), text);
});

test("a bank transfer invoice shows its issue date and the buyer's reference next to the payment date", () => {
  const email = renderPurchaseEmail({
    ...common,
    kind: "pack",
    credits: 1000,
    receipt: {
      ...receipt,
      paidAt: "2027-01-10T10:00:00Z",
      issuedAt: "2026-12-22T20:00:00Z",
      lines: [{ codes: 1000, amount: 615000 }],
      buyer: { ...receipt.buyer, reference: "PO <7>" },
    },
  });
  assert.match(email.text, /Date of issue: December 22, 2026/);
  assert.match(email.text, /Your reference: PO <7>/);
  assert.match(email.html, /PO &lt;7&gt;/);
  assert.match(email.text, /Paid in full on January 10, 2027/);
  assert.match(email.text, /Pack of 1000 permanent QR codes/);
});
