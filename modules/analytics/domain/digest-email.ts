import { SELLER } from "@/modules/billing";
import { format, formatNumber, plural } from "@/modules/i18n";
import emailMessages from "@/messages/emails/en.ts";
import copy from "@/messages/emails/weekly-digest.en.ts";
import {
  button,
  card,
  EMAIL_COLORS,
  emailDocument,
  emailFooter,
  emailFooterText,
  escapeHtml,
  heading,
  html,
  link,
  paragraph,
  plainText,
  raw,
  subheading,
} from "@/modules/notifications";
import { weekChange, type DigestContent, type DigestWeek } from "./digest.ts";

const LOCALE = "en";
const dayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", timeZone: "UTC" });
const fmtDay = (day: string) => dayFormat.format(new Date(`${day}T00:00:00Z`));
const fmtNumber = (n: number) => formatNumber(LOCALE, n);

function changeText(current: number, previous: number): string {
  const change = weekChange(current, previous);
  if (change === null) return copy.changeNew;
  if (change === 0) return copy.changeSame;
  return format(change > 0 ? copy.changeUp : copy.changeDown, { percent: Math.abs(change) });
}

/** Pure rendering: the caller signs the unsubscribe token before rendering. */
export function renderDigest(content: DigestContent, week: DigestWeek, siteOrigin: string, userId: string, token: string, supportEmail: string) {
  const origin = siteOrigin.replace(/\/+$/, "");
  const from = fmtDay(week.from);
  const to = fmtDay(week.to);
  const query = new URLSearchParams({ u: userId, t: token }).toString();
  const unsubscribe = `${origin}/digest/unsubscribe?${query}`;
  const oneClick = `${origin}/api/digest/unsubscribe?${query}`;
  const dashboard = `${origin}/dashboard`;
  const subject = plural(LOCALE, content.total, copy.subject);
  const total = plural(LOCALE, content.total, copy.total);
  const period = format(copy.period, { from, to });
  const change = changeText(content.total, content.previousTotal);
  const more = content.more > 0 ? plural(LOCALE, content.more, copy.more) : "";

  const colors = EMAIL_COLORS;
  // Three columns need a real table rather than the two-column receipt rows helper.
  const tableRows = content.codes
    .map(
      (c) =>
        `<tr><td style="padding:8px 0;border-top:1px solid ${colors.line};word-break:break-word">${escapeHtml(c.name)}<br><span style="color:${colors.muted};font-size:13px">${escapeHtml(c.link)}</span></td>` +
        `<td style="padding:8px 0;border-top:1px solid ${colors.line};text-align:right;font-weight:600">${fmtNumber(c.scans)}</td>` +
        `<td style="padding:8px 0 8px 12px;border-top:1px solid ${colors.line};text-align:right;color:${colors.muted}">${fmtNumber(c.previous)}</td></tr>`,
    )
    .join("");
  const table = raw(
    `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${colors.ink}">` +
      `<tr><th scope="col" style="text-align:left;color:${colors.muted};padding-bottom:4px">${escapeHtml(copy.colCode)}</th>` +
      `<th scope="col" style="text-align:right;color:${colors.muted};padding-bottom:4px">${escapeHtml(copy.colScans)}</th>` +
      `<th scope="col" style="text-align:right;color:${colors.muted};padding:0 0 4px 12px">${escapeHtml(copy.colBefore)}</th></tr>${tableRows}</table>`,
  );

  const footer = {
    messages: { ...emailMessages.common, footerWhy: copy.why },
    company: SELLER,
    supportEmail,
    siteUrl: origin,
  };

  return {
    subject,
    html: emailDocument({
      title: subject,
      preheader: format(copy.preheader, { from, to }),
      brand: emailMessages.brand,
      lang: LOCALE,
      body: html(
        heading(copy.heading),
        paragraph(period, { muted: true }),
        card(subheading(total), paragraph(change, { muted: true }), table, more ? paragraph(more, { small: true, muted: true }) : null),
        button(copy.openStats, dashboard),
        paragraph(copy.privacy, { small: true, muted: true }),
      ),
      footer: html(
        emailFooter(footer),
        raw('<p style="margin:10px 0 0">'),
        link(copy.unsubscribe, unsubscribe),
        raw("</p>"),
      ),
    }),
    text: plainText([
      copy.heading,
      period,
      `${total}. ${change}.`,
      [...content.codes.map((c) => `${c.name} (${c.link}): ${fmtNumber(c.scans)} / ${fmtNumber(c.previous)}`), ...(more ? [more] : [])].join("\n"),
      `${copy.openStats}: ${dashboard}`,
      copy.privacy,
      `${emailFooterText(footer)}\n${copy.unsubscribe}: ${unsubscribe}`,
    ]),
    headers: {
      "List-Unsubscribe": `<${oneClick}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
