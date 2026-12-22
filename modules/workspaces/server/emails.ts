import "server-only";
import { optionalEnv, supportEmail } from "@/modules/core/server";
import { format } from "@/modules/i18n";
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
import emailMessages from "@/messages/emails";
import messages from "@/messages/workspaces";
import { SELLER } from "@/modules/billing";

export const siteUrl = () => optionalEnv("SITE_URL") ?? `https://${SELLER.website}`;

function footerInput() {
  return {
    messages: emailMessages.en.common,
    company: SELLER,
    supportEmail: supportEmail(),
    siteUrl: siteUrl(),
  };
}

function render(input: {
  to: string;
  subject: string;
  preheader: string;
  heading: string;
  intro: string;
  cta: string;
  url: string;
  expiry: string;
}) {
  const t = messages.en.emails;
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
      brand: emailMessages.en.brand,
      body,
      footer: emailFooter(footerInput()),
    }),
    text: plainText([input.heading, input.intro, `${input.cta}: ${input.url}`, input.expiry, t.ignore, emailFooterText(footerInput())]),
  };
}

export async function sendInviteEmail(input: { to: string; inviter: string; role: string; token: string }) {
  const t = messages.en.emails;
  const values = { inviter: input.inviter, role: input.role, email: input.to };
  return sendEmail({
    ...render({
      to: input.to,
      subject: format(t.inviteSubject, values),
      preheader: t.invitePreheader,
      heading: t.inviteHeading,
      intro: format(t.inviteIntro, values),
      cta: t.inviteCta,
      url: `${siteUrl()}/invite/${input.token}`,
      expiry: format(t.inviteExpiry, values),
    }),
    tags: { kind: "team_invite" },
  });
}

export async function sendTransferEmail(input: { to: string; sender: string; shortLink: string; token: string }) {
  const t = messages.en.emails;
  const values = { sender: input.sender, shortLink: input.shortLink, email: input.to };
  return sendEmail({
    ...render({
      to: input.to,
      subject: format(t.transferSubject, values),
      preheader: t.transferPreheader,
      heading: t.transferHeading,
      intro: format(t.transferIntro, values),
      cta: t.transferCta,
      url: `${siteUrl()}/transfer/${input.token}`,
      expiry: format(t.transferExpiry, values),
    }),
    tags: { kind: "code_transfer" },
  });
}
