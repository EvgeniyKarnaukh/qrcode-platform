import "server-only";
import { optionalEnv, supportEmail } from "@/modules/core/server";
import { format, href, type Locale } from "@/modules/i18n";
import {
  button,
  emailDocument,
  emailFooter,
  emailFooterText,
  heading,
  html,
  link,
  paragraph,
  plainText,
} from "@/modules/notifications";
import { sendEmail } from "@/modules/notifications/server";
import emailMessages, { type EmailMessages } from "@/messages/emails";
import messages from "@/messages/workspaces";
import { SELLER } from "@/modules/billing";
import type { MemberRole } from "../domain/roles.ts";

export const siteUrl = () => optionalEnv("SITE_URL") ?? `https://${SELLER.website}`;

function footerInput(common: EmailMessages["common"]) {
  return {
    messages: common,
    company: SELLER,
    supportEmail: supportEmail(),
    siteUrl: siteUrl(),
  };
}

async function render(input: {
  locale: Locale;
  to: string;
  subject: string;
  preheader: string;
  heading: string;
  intro: string;
  cta: string;
  url: string;
  expiry: string;
}) {
  const [{ emails: t }, email] = await Promise.all([messages.load(input.locale), emailMessages.load(input.locale)]);
  const footer = footerInput(email.common);
  const body = html(
    heading(input.heading),
    paragraph(input.intro),
    button(input.cta, input.url),
    paragraph(link(input.url, input.url), { small: true }),
    paragraph(input.expiry, { small: true, muted: true }),
    paragraph(t.ignore, { small: true, muted: true }),
  );
  return {
    to: input.to,
    subject: input.subject,
    html: emailDocument({
      title: input.subject,
      preheader: input.preheader,
      brand: email.brand,
      body,
      footer: emailFooter(footer),
      lang: input.locale,
    }),
    text: plainText([input.heading, input.intro, `${input.cta}: ${input.url}`, input.expiry, t.ignore, emailFooterText(footer)]),
  };
}

/** Emails to people we may not know yet, so they use the language of the person who sends them. */
export async function sendInviteEmail(input: { locale: Locale; to: string; inviter: string; role: MemberRole; token: string }) {
  const { emails: t, roles } = await messages.load(input.locale);
  const values = { inviter: input.inviter, role: roles[input.role], email: input.to };
  return sendEmail({
    ...(await render({
      locale: input.locale,
      to: input.to,
      subject: format(t.inviteSubject, values),
      preheader: t.invitePreheader,
      heading: t.inviteHeading,
      intro: format(t.inviteIntro, values),
      cta: t.inviteCta,
      url: `${siteUrl()}${href(input.locale, `/invite/${input.token}`)}`,
      expiry: format(t.inviteExpiry, values),
    })),
    tags: { kind: "team_invite" },
  });
}

export async function sendTransferEmail(input: { locale: Locale; to: string; sender: string; shortLink: string; token: string }) {
  const { emails: t } = await messages.load(input.locale);
  const values = { sender: input.sender, shortLink: input.shortLink, email: input.to };
  return sendEmail({
    ...(await render({
      locale: input.locale,
      to: input.to,
      subject: format(t.transferSubject, values),
      preheader: t.transferPreheader,
      heading: t.transferHeading,
      intro: format(t.transferIntro, values),
      cta: t.transferCta,
      url: `${siteUrl()}${href(input.locale, `/transfer/${input.token}`)}`,
      expiry: format(t.transferExpiry, values),
    })),
    tags: { kind: "code_transfer" },
  });
}
