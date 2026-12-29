import type { EmailMessages } from "@/messages/emails/en";
import { emailFooter, emailFooterText } from "./footer.ts";
import {
  badge,
  button,
  card,
  emailDocument,
  fill,
  heading,
  html,
  image,
  lines,
  link,
  list,
  notice,
  paragraph,
  plainText,
  raw,
  rows,
  subheading,
  type SafeHtml,
} from "./html.ts";

/** What a receipt shows. billing's Receipt has this shape. */
export interface Receipt {
  number: string;
  paidAt: string;
  /** Set when the invoice was issued before payment (bank transfer). */
  issuedAt?: string | null;
  livemode: boolean;
  currency: string;
  lines: { codes: number; amount: number }[];
  subtotal: number;
  discount: number;
  total: number;
  net: number;
  vat: number;
  vatRatePercent: number;
  buyer: { email: string; name: string | null; address: string[]; country: string | null; taxId: string | null; reference?: string | null };
  status: "paid" | "refunded" | "disputed";
}

/** The seller printed on the receipt. */
export interface Seller {
  name: string;
  croNumber: string;
  vatNumber: string;
  address: readonly string[];
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

interface Common {
  messages: EmailMessages;
  locale: string;
  /** Public origin used for links in the email. */
  siteUrl: string;
  supportEmail: string;
  seller: Seller;
  buyerEmail: string;
  livemode: boolean;
  /** Null when Link, Stripe's service, was the seller: it sends its own receipt and invoice. */
  receipt: Receipt | null;
  receiptUrl: string;
  /** Confirms in writing what the buyer agreed to about immediate delivery. */
  withConsentNote?: boolean;
  /** Sign-in link that lands on the right dashboard page. */
  actionUrl: string;
}

export interface CodePurchaseEmail extends Common {
  kind: "code";
  actionLabel?:string;
  code: { name: string | null; link: string; destination: string };
  /** `cid:` reference of the attached PNG shown in the email. */
  imageSrc: string;
}

export interface PackPurchaseEmail extends Common {
  kind: "pack";
  credits: number;
}

export type PurchaseEmail = CodePurchaseEmail | PackPurchaseEmail;

export function formatMoney(cents: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}

export function formatReceiptDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Europe/Dublin" }).format(new Date(iso)).replace(/\s*р\.$/, ""); // Ukrainian "2026 р." would end a sentence with two dots
}

export function countryName(code: string | null, locale: string): string | null {
  if (!code) return null;
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

export function receiptItemLabel(receipt: Receipt, m: EmailMessages["receipt"]): string {
  return itemLabel(receipt.lines[0]?.codes ?? 1, m);
}

/** One code, or a pack of several. */
export function itemLabel(codes: number, m: EmailMessages["receipt"]): string {
  return codes > 1 ? fill(m.itemPack, { count: codes }) : m.itemSingle;
}

/** Buyer lines of the receipt: name, email, address, country, VAT ID. */
export function buyerLines(receipt: Receipt, m: EmailMessages["receipt"], locale: string): string[] {
  const { buyer } = receipt;
  return [
    buyer.name,
    buyer.email,
    ...buyer.address,
    countryName(buyer.country, locale),
    buyer.taxId ? `${m.buyerTaxIdLabel}: ${buyer.taxId}` : null,
    buyer.reference ? `${m.buyerReferenceLabel}: ${buyer.reference}` : null,
  ].filter((part): part is string => Boolean(part));
}

/** The date row: one date for a sale paid on the spot, the issue date for an invoice paid later. */
export function receiptDateRow(receipt: Receipt, m: EmailMessages["receipt"], locale: string) {
  return receipt.issuedAt
    ? { label: m.issuedLabel, value: formatReceiptDate(receipt.issuedAt, locale) }
    : { label: m.dateLabel, value: formatReceiptDate(receipt.paidAt, locale) };
}

/** Money rows of the receipt, shared by the email and the text version. */
export function receiptRows(receipt: Receipt, m: EmailMessages["receipt"], locale: string) {
  const money = (cents: number) => formatMoney(cents, receipt.currency, locale);
  return [
    { label: receiptItemLabel(receipt, m), value: money(receipt.subtotal) },
    ...(receipt.discount > 0 ? [{ label: m.discount, value: `−${money(receipt.discount)}` }] : []),
    { label: m.net, value: money(receipt.net), top: true },
    { label: fill(m.vat, { rate: receipt.vatRatePercent }), value: money(receipt.vat) },
    { label: m.total, value: money(receipt.total), strong: true, top: true },
  ];
}

function receiptCard(input: PurchaseEmail): SafeHtml {
  const m = input.messages.receipt;
  const r = input.receipt;
  if (!r) {
    return card(
      subheading(m.linkTitle),
      paragraph(m.linkNote),
      paragraph(m.linkRefund, { small: true, muted: true }),
      paragraph(link(m.view, input.receiptUrl), { small: true }),
    );
  }
  return card(
    subheading(m.title),
    rows([
      { label: m.numberLabel, value: r.number },
      receiptDateRow(r, m, input.locale),
    ]),
    raw('<div style="height:12px"></div>'),
    rows([
      { label: m.sellerLabel, value: lines([input.seller.name, ...input.seller.address, `VAT ${input.seller.vatNumber}`]) },
      { label: m.buyerLabel, value: lines(buyerLines(r, m, input.locale)) },
    ]),
    raw('<div style="height:12px"></div>'),
    rows(receiptRows(r, m, input.locale)),
    raw('<div style="height:12px"></div>'),
    paragraph(fill(m.paidNote, { date: formatReceiptDate(r.paidAt, input.locale) }), { small: true, muted: true }),
    paragraph(link(m.view, input.receiptUrl), { small: true }),
  );
}

function receiptText(input: PurchaseEmail): string {
  const m = input.messages.receipt;
  const r = input.receipt;
  if (!r) return [m.linkTitle, m.linkNote, m.linkRefund, `${m.view}: ${input.receiptUrl}`].join("\n");
  const date = receiptDateRow(r, m, input.locale);
  return [
    `${m.title}`,
    `${m.numberLabel}: ${r.number}`,
    `${date.label}: ${date.value}`,
    `${m.sellerLabel}: ${[input.seller.name, ...input.seller.address, `VAT ${input.seller.vatNumber}`].join(", ")}`,
    `${m.buyerLabel}: ${buyerLines(r, m, input.locale).join(", ")}`,
    ...receiptRows(r, m, input.locale).map((row) => `${row.label}: ${row.value}`),
    fill(m.paidNote, { date: formatReceiptDate(r.paidAt, input.locale) }),
    `${m.view}: ${input.receiptUrl}`,
  ].join("\n");
}

function footerInput(input: PurchaseEmail) {
  return {
    messages: input.messages.common,
    company: input.seller,
    supportEmail: input.supportEmail,
    siteUrl: input.siteUrl,
    withRefund: true,
  };
}

/** The one email a buyer gets after paying: what they bought, how to use it, and the receipt. */
export function renderPurchaseEmail(input: PurchaseEmail): RenderedEmail {
  const m = input.messages;
  const test = input.livemode ? null : m.common.testNotice;
  const email = input.buyerEmail;

  if (input.kind === "code") {
    const c = m.code;
    const subject = fill(c.subject, { link: input.code.link.replace(/^https?:\/\//, "") });
    const body = html(
      test ? notice(test) : null,
      badge(c.badge),
      heading(c.heading),
      paragraph(c.intro),
      card(
        raw('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:4px 0 16px">'),
        image(input.imageSrc, fill(c.qrAlt, { link: input.code.link }), 200),
        raw("</td></tr></table>"),
        rows([
          ...(input.code.name ? [{ label: c.nameLabel, value: input.code.name }] : []),
          { label: c.linkLabel, value: link(input.code.link, input.code.link) },
          { label: c.opensLabel, value: input.code.destination },
        ]),
      ),
      paragraph(c.editNote),
      paragraph(c.filesNote, { muted: true }),
      button(input.actionLabel??c.cta, input.actionUrl),
      paragraph(fill(c.signInNote, { email }), { small: true, muted: true }),
      raw('<div style="height:8px"></div>'),
      receiptCard(input),
      input.withConsentNote ? paragraph(c.consentNote, { small: true, muted: true }) : null,
    );
    return {
      subject,
      html: emailDocument({
        title: subject,
        preheader: c.preheader,
        brand: m.brand,
        body,
        footer: emailFooter(footerInput(input)),
        lang: input.locale,
      }),
      text: plainText([
        test,
        c.heading,
        c.intro,
        [
          input.code.name ? `${c.nameLabel}: ${input.code.name}` : null,
          `${c.linkLabel}: ${input.code.link}`,
          `${c.opensLabel}: ${input.code.destination}`,
        ]
          .filter(Boolean)
          .join("\n"),
        c.editNote,
        c.filesNote,
        `${input.actionLabel??c.cta}: ${input.actionUrl}`,
        receiptText(input),
        input.withConsentNote ? c.consentNote : null,
        emailFooterText(footerInput(input)),
      ]),
    };
  }

  const p = m.pack;
  const subject = fill(p.subject, { count: input.credits });
  const body = html(
    test ? notice(test) : null,
    badge(p.badge),
    heading(fill(p.heading, { count: input.credits })),
    paragraph(p.intro),
    card(subheading(p.stepsTitle), list([p.step1, p.step2, p.step3])),
    button(p.cta, input.actionUrl),
    paragraph(fill(p.signInNote, { email }), { small: true, muted: true }),
    raw('<div style="height:8px"></div>'),
    receiptCard(input),
    input.withConsentNote ? paragraph(p.consentNote, { small: true, muted: true }) : null,
  );
  return {
    subject,
    html: emailDocument({
      title: subject,
      preheader: p.preheader,
      brand: m.brand,
      body,
      footer: emailFooter(footerInput(input)),
      lang: input.locale,
    }),
    text: plainText([
      test,
      fill(p.heading, { count: input.credits }),
      p.intro,
      `${p.stepsTitle}\n1. ${p.step1}\n2. ${p.step2}\n3. ${p.step3}`,
      `${p.cta}: ${input.actionUrl}`,
      receiptText(input),
      input.withConsentNote ? p.consentNote : null,
      emailFooterText(footerInput(input)),
    ]),
  };
}
