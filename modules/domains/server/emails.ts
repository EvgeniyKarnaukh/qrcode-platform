import "server-only";
import { getUserEmails, getUserLanguage } from "@/modules/auth/server";
import { SELLER } from "@/modules/billing";
import { optionalEnv, supportEmail } from "@/modules/core/server";
import { DEFAULT_LOCALE, format, href } from "@/modules/i18n";
import { button, emailDocument, emailFooter, emailFooterText, heading, html, paragraph, plainText } from "@/modules/notifications";
import { sendEmail } from "@/modules/notifications/server";
import emailMessages from "@/messages/emails";
import messages from "@/messages/domains";

/** In the owner's language. It is a warning, so a failed language lookup sends it in English. */
export async function sendDomainBrokenEmail(accountId: string, hostname: string, target: string): Promise<void> {
  const to = (await getUserEmails([accountId])).get(accountId);
  if (!to) return;
  const lang = await getUserLanguage(accountId).catch(() => DEFAULT_LOCALE);
  const [{ email: t }, mail] = await Promise.all([messages.load(lang), emailMessages.load(lang)]);
  const siteUrl = optionalEnv("SITE_URL") ?? `https://${SELLER.website}`;
  const footer = { messages: mail.common, company: SELLER, supportEmail: supportEmail(), siteUrl };
  const values = { hostname, target };
  const subject = format(t.subject, values);
  const lines = [format(t.what, values), format(t.fix, values), t.still];
  const url = `${siteUrl}${href(lang, "/dashboard/domains")}`;
  await sendEmail({
    to,
    subject,
    html: emailDocument({
      title: subject,
      preheader: lines[0],
      brand: mail.brand,
      lang,
      body: html(heading(t.heading), ...lines.map((line) => paragraph(line)), button(t.cta, url)),
      footer: emailFooter(footer),
    }),
    text: plainText([t.heading, ...lines, `${t.cta}: ${url}`, emailFooterText(footer)]),
    tags: { kind: "domain_broken" },
  });
}
