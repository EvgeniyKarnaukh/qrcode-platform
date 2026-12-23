/**
 * pnpm emails
 * 1. Writes the Supabase sign-in templates to supabase/templates/ (paste them into
 *    Supabase → Authentication → Email Templates; see supabase/templates/README.md).
 * 2. Writes sample purchase emails to .email-preview/ to open in a browser.
 */
/* eslint-disable no-restricted-imports -- a dev script: reads module internals directly so Node runs it without aliases */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import messages from "../messages/emails/en.ts";
import type { EmailMessages } from "../messages/emails/index.ts";
import { LOCALES } from "../modules/i18n/domain/locales.ts";
import { SELLER, splitVat } from "../modules/billing/domain/receipt.ts";
import { renderAuthTemplate, renderAuthTemplates } from "../modules/notifications/domain/auth.ts";
import { renderPurchaseEmail, type Receipt } from "../modules/notifications/domain/purchase.ts";
import { encodeMonochromePng } from "../modules/notifications/server/png.ts";
import { createMatrix, QUIET_ZONE } from "../modules/qr-render/domain/matrix.ts";
/* eslint-enable no-restricted-imports */

const siteUrl = "https://lifetimeqrcode.com";
const root = process.cwd();

const languages = Object.fromEntries(
  await Promise.all(LOCALES.map(async (locale) => [locale, (await import(`../messages/emails/${locale}.ts`)).default])),
) as Record<string, EmailMessages> & { en: EmailMessages };

const templates = join(root, "supabase", "templates");
mkdirSync(templates, { recursive: true });
for (const kind of ["magic-link", "confirm-signup"] as const) {
  const { subject, html } = renderAuthTemplates(kind, { messages: languages, company: SELLER, siteUrl });
  writeFileSync(join(templates, `${kind}.html`), html + "\n");
  writeFileSync(join(templates, `${kind}.subject.txt`), subject + "\n");
}

const out = join(root, ".email-preview");
mkdirSync(out, { recursive: true });

const receipt = (total: number, codes: number, number: string): Receipt => ({
  number,
  paidAt: "2026-11-29T18:42:00Z",
  livemode: true,
  currency: "eur",
  lines: [{ codes, amount: total }],
  subtotal: total,
  discount: 0,
  total,
  ...splitVat(total),
  vatRatePercent: 23,
  buyer: {
    email: "anna@yourcafe.com",
    name: "Anna's Café Ltd",
    address: ["12 Main Street", "D02 X285 Dublin"],
    country: "IE",
    taxId: "IE1234567T",
  },
  status: "paid",
});

const link = "https://ltqr.net/k7m2pq9";
const matrix = createMatrix(link.toUpperCase(), "Q");
const side = matrix.size + QUIET_ZONE * 2;
const pixels = Array.from({ length: side }, (_, y) =>
  Array.from({ length: side }, (_, x) => Boolean(matrix.modules[y - QUIET_ZONE]?.[x - QUIET_ZONE])),
);
const png = encodeMonochromePng(pixels, 8).toString("base64");
const common = { messages, locale: "en", siteUrl, supportEmail: "help@example.com", seller: SELLER, buyerEmail: "anna@yourcafe.com", livemode: true, withConsentNote: true, receiptUrl: `${siteUrl}/login?next=/dashboard/receipts/1` };

const samples = {
  "purchase-code": renderPurchaseEmail({
    ...common,
    kind: "code",
    receipt: receipt(2900, 1, "LQ-2026-000001"),
    code: { name: "Menu, table cards", link, destination: "https://yourcafe.com/menu" },
    imageSrc: `data:image/png;base64,${png}`,
    actionUrl: `${siteUrl}/login?next=/dashboard`,
  }),
  "purchase-code-link": renderPurchaseEmail({
    ...common,
    kind: "code",
    receipt: null,
    code: { name: "Menu, table cards", link, destination: "https://yourcafe.com/menu" },
    imageSrc: `data:image/png;base64,${png}`,
    actionUrl: `${siteUrl}/login?next=/dashboard`,
  }),
  "purchase-pack-10": renderPurchaseEmail({
    ...common,
    kind: "pack",
    receipt: receipt(19900, 10, "LQ-2026-000002"),
    credits: 10,
    actionUrl: `${siteUrl}/login?next=/dashboard/bulk`,
  }),
};
for (const [name, email] of Object.entries(samples)) {
  writeFileSync(join(out, `${name}.html`), email.html);
  writeFileSync(join(out, `${name}.txt`), `Subject: ${email.subject}\n\n${email.text}`);
}
for (const kind of ["magic-link", "confirm-signup"]) {
  const { html } = renderAuthTemplate(kind as "magic-link", { messages, company: SELLER, siteUrl });
  writeFileSync(join(out, `${kind}.html`), html.replaceAll("{{ .ConfirmationURL }}", `${siteUrl}/auth/callback?code=example`));
}
console.log(`Wrote templates to ${templates} and previews to ${out}`);
