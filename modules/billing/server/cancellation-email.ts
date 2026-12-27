import "server-only";
import cancelMessages from "@/messages/cancel";
import emailMessages from "@/messages/emails";
import { supportEmail } from "@/modules/core/server";
import { DEFAULT_LOCALE, intlLocale } from "@/modules/i18n";
import {
  card,
  emailDocument,
  emailFooter,
  emailFooterText,
  fill,
  formatMoney,
  formatReceiptDate,
  heading,
  html,
  paragraph,
  plainText,
  rows,
} from "@/modules/notifications";
import { sendEmail } from "@/modules/notifications/server";
import { SELLER } from "../domain/receipt.ts";
import type { Cancellation } from "./cancellations.ts";

/**
 * The acknowledgement on a durable medium that s. 115A of the Consumer Rights Act 2022 asks for:
 * what was cancelled, by whom, and the date and time we got it. Returns false if email is not set up.
 */
export async function sendCancellationEmail(c: Cancellation, siteOrigin: string): Promise<boolean> {
  const [t, m] = await Promise.all([cancelMessages.load(c.locale), emailMessages.load(c.locale)]);
  const e = t.email;
  const locale = c.locale === DEFAULT_LOCALE ? "en-IE" : intlLocale(c.locale);
  const refund = c.quote ? formatMoney(c.quote.refund, c.quote.currency, locale) : null;
  const ends = c.kind === "plan_end" && c.endsAt ? formatReceiptDate(c.endsAt, locale) : null;
  const received = fill(e.time, {
    when: new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "medium", timeZone: "Europe/Dublin" }).format(new Date(c.submittedAt)),
  });

  const isRequest = c.kind === "request";
  const subject = refund ? fill(e.subject.refund, { amount: refund }) : ends ? fill(e.subject.end, { date: ends }) : e.subject.request;
  const title = isRequest ? e.heading.request : c.kind === "plan_end" ? e.heading.end : e.heading.refund;
  const facts = [
    { label: e.contract, value: t.public.contracts[c.contract] },
    { label: e.name, value: c.name },
    ...(c.receiptNumber ? [{ label: e.receipt, value: c.receiptNumber }] : []),
    { label: e.received, value: received },
    ...(refund ? [{ label: e.refund, value: refund, strong: true }] : []),
    ...(ends ? [{ label: e.ends, value: ends, strong: true }] : []),
  ];
  const notes = isRequest
    ? [e.requestNote, e.codesNote, e.notYou]
    : refund
      ? [e.refundNote, e.codesNote, e.creditsNote]
      : [e.endNote, e.codesNote];
  const footer = { messages: m.common, company: SELLER, supportEmail: supportEmail(), siteUrl: siteOrigin, withRefund: false };

  const result = await sendEmail({
    to: c.email,
    subject,
    replyTo: supportEmail(),
    idempotencyKey: `cancellation-${c.id}`,
    tags: { type: "cancellation", kind: c.kind },
    html: emailDocument({
      title: subject,
      preheader: e.preheader,
      brand: m.brand,
      lang: c.locale,
      body: html(heading(title), paragraph(e.intro), card(rows(facts)), ...notes.map((note) => paragraph(note))),
      footer: emailFooter(footer),
    }),
    text: plainText([title, e.intro, facts.map((f) => `${f.label}: ${f.value}`).join("\n"), ...notes, emailFooterText(footer)]),
  });
  return result.state === "sent";
}
