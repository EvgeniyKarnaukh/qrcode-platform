import type { EmailMessages } from "@/messages/emails/en";
import { emailFooter, type FooterInput } from "./footer.ts";
import { button, emailDocument, html, link, paragraph, heading } from "./html.ts";

export type AuthTemplateKind = "magic-link" | "confirm-signup";

/**
 * Sign-in emails are sent by Supabase Auth (through Resend SMTP), not by our code.
 * These render the HTML to paste into Supabase → Authentication → Email Templates.
 * `{{ .ConfirmationURL }}` is Supabase's placeholder for the one-time link.
 */
export function renderAuthTemplate(
  kind: AuthTemplateKind,
  input: { messages: EmailMessages; company: FooterInput["company"]; supportEmail: string; siteUrl: string },
): { subject: string; html: string } {
  const a = input.messages.auth;
  const url = "{{ .ConfirmationURL }}";
  const copy =
    kind === "magic-link"
      ? { subject: a.magicLinkSubject, preheader: a.magicLinkPreheader, heading: a.magicLinkHeading, intro: a.magicLinkIntro, cta: a.magicLinkCta }
      : { subject: a.confirmSubject, preheader: a.confirmPreheader, heading: a.confirmHeading, intro: a.confirmIntro, cta: a.confirmCta };

  const body = html(
    heading(copy.heading),
    paragraph(copy.intro),
    button(copy.cta, url),
    paragraph(a.fallback, { small: true, muted: true }),
    paragraph(link(url, url), { small: true }),
    paragraph(a.ignore, { small: true, muted: true }),
  );
  return {
    subject: copy.subject,
    html: emailDocument({
      title: copy.subject,
      preheader: copy.preheader,
      brand: input.messages.brand,
      body,
      footer: emailFooter({
        messages: input.messages.common,
        company: input.company,
        supportEmail: input.supportEmail,
        siteUrl: input.siteUrl,
      }),
    }),
  };
}
