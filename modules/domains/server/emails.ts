import "server-only";
import { getUserEmails } from "@/modules/auth/server";
import { SELLER } from "@/modules/billing";
import { optionalEnv, supportEmail } from "@/modules/core/server";
import { format } from "@/modules/i18n";
import { button, emailDocument, emailFooter, emailFooterText, heading, html, paragraph, plainText } from "@/modules/notifications";
import { sendEmail } from "@/modules/notifications/server";
import emailMessages from "@/messages/emails";
import messages from "@/messages/domains";

/** English, like the other account emails: we do not store the owner's language. */
export async function sendDomainBrokenEmail(accountId: string, hostname: string, target: string): Promise<void> {
  const to = (await getUserEmails([accountId])).get(accountId);
  if (!to) return;
  const t = messages.en.email;
  const siteUrl = optionalEnv("SITE_URL") ?? `https://${SELLER.website}`;
  const footer = { messages: emailMessages.en.common, company: SELLER, supportEmail: supportEmail(), siteUrl };
  const values = { hostname, target };
  const subject = format(t.subject, values);
  const lines = [format(t.what, values), format(t.fix, values), t.still];
  const url = `${siteUrl}/dashboard/domains`;
  await sendEmail({
    to,
    subject,
    html: emailDocument({
      title: subject,
      preheader: lines[0],
      brand: emailMessages.en.brand,
      body: html(heading(t.heading), ...lines.map((line) => paragraph(line)), button(t.cta, url)),
      footer: emailFooter(footer),
    }),
    text: plainText([t.heading, ...lines, `${t.cta}: ${url}`, emailFooterText(footer)]),
    tags: { kind: "domain_broken" },
  });
}
