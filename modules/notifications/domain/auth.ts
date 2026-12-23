import type { EmailMessages } from "@/messages/emails/en";
import { emailFooter, type FooterInput } from "./footer.ts";
import { button, emailDocument, html, link, paragraph, heading } from "./html.ts";

export type AuthTemplateKind = "magic-link" | "confirm-signup";

/**
 * One subject for every language and both emails: Supabase refuses a subject template over 255
 * characters, and ten languages with their conditions need about 700. The body is translated.
 */
export const AUTH_SUBJECT = "Lifetime QR Code: login";

/** Same HTML with different texts, so the languages can be merged piece by piece. */
const pieces = (rendered: string) => rendered.split(/(<[^>]+>)/);

/**
 * One Supabase template for all languages. Supabase runs Go templates, and `.Data` is the user
 * metadata, where we keep the person's language as `lang` (modules/auth/server/language.ts).
 * Anyone without one gets English.
 */
function mergeLanguages(byLanguage: Record<string, string>): string {
  const { en, ...others } = byLanguage;
  const base = pieces(en);
  const translated = Object.entries(others).map(([lang, rendered]) => ({ lang, parts: pieces(rendered) }));
  if (translated.some(({ parts }) => parts.length !== base.length)) throw new Error("sign-in templates differ in structure");
  const merged = base.map((text, i) => {
    const different = translated.filter(({ parts }) => parts[i] !== text);
    if (different.length === 0) return text;
    const branches = different.map(({ lang, parts }, n) => `{{ ${n ? "else if" : "if"} eq $lang "${lang}" }}${parts[i]}`);
    return `${branches.join("")}{{ else }}${text}{{ end }}`;
  });
  return `{{ $lang := printf "%v" .Data.lang }}${merged.join("")}`;
}

/** What to paste into Supabase: one subject, and a body that holds every language and picks one when the email is sent. */
export function renderAuthTemplates(
  kind: AuthTemplateKind,
  input: { messages: Record<string, EmailMessages> & { en: EmailMessages }; company: FooterInput["company"]; siteUrl: string },
): { subject: string; html: string } {
  const rendered = Object.entries(input.messages).sort(([a], [b]) => a.localeCompare(b)).map(([lang, messages]) => [lang, renderAuthTemplate(kind, { ...input, messages, lang })] as const);
  return { subject: AUTH_SUBJECT, html: mergeLanguages(Object.fromEntries(rendered.map(([lang, email]) => [lang, email.html]))) };
}

/**
 * Sign-in emails are sent by Supabase Auth (through Resend SMTP), not by our code.
 * These render the HTML to paste into Supabase → Authentication → Email Templates.
 * `{{ .ConfirmationURL }}` is Supabase's placeholder for the one-time link.
 */
export function renderAuthTemplate(
  kind: AuthTemplateKind,
  input: { messages: EmailMessages; company: FooterInput["company"]; siteUrl: string; lang?: string },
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
      lang: input.lang,
      body,
      footer: emailFooter({
        messages: input.messages.common,
        company: input.company,
        siteUrl: input.siteUrl,
      }),
    }),
  };
}
