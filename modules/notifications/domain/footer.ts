import { fill, html, link, raw, type SafeHtml } from "./html.ts";

export interface FooterInput {
  messages: {
    help: string;
    footerWhy: string;
    footerCompany: string;
    footerRefund: string;
    refundPolicy: string;
    terms: string;
  };
  company: { name: string; croNumber: string; vatNumber: string; address: readonly string[] };
  /** Left out of the sign-in templates, which are committed to a public repository: they link to the support page. */
  supportEmail?: string;
  /** Public site origin, like https://lifetimeqrcode.com */
  siteUrl: string;
  /** Show the refund rule (purchase emails) or not (sign-in emails). */
  withRefund?: boolean;
}

/** Small print under every email: help, refund rule, legal identity of the seller. */
export function emailFooter(input: FooterInput): SafeHtml {
  const m = input.messages;
  const host = input.siteUrl.replace(/^https?:\/\//, "");
  const [helpBefore, helpAfter = ""] = m.help.split("{email}");
  return html(
    raw('<p style="margin:0 0 10px">'),
    helpBefore,
    input.supportEmail
      ? link(input.supportEmail, `mailto:${input.supportEmail}`)
      : link(`${host}/support`, `${input.siteUrl}/support`),
    helpAfter,
    raw("</p>"),
    input.withRefund
      ? html(
          raw('<p style="margin:0 0 10px">'),
          m.footerRefund,
          " ",
          link(m.refundPolicy, `${input.siteUrl}/refund-policy`),
          " · ",
          link(m.terms, `${input.siteUrl}/terms`),
          raw("</p>"),
        )
      : null,
    raw('<p style="margin:0 0 4px">'),
    fill(m.footerCompany, {
      name: input.company.name,
      cro: input.company.croNumber,
      vat: input.company.vatNumber,
    }),
    raw("<br>"),
    input.company.address.join(", "),
    raw("</p>"),
    raw('<p style="margin:0">'),
    fill(m.footerWhy, { site: host }),
    raw("</p>"),
  );
}

export function emailFooterText(input: FooterInput): string {
  const m = input.messages;
  const host = input.siteUrl.replace(/^https?:\/\//, "");
  return [
    fill(m.help, { email: input.supportEmail ?? `${input.siteUrl}/support` }),
    input.withRefund ? `${m.footerRefund} ${m.refundPolicy}: ${input.siteUrl}/refund-policy` : null,
    fill(m.footerCompany, { name: input.company.name, cro: input.company.croNumber, vat: input.company.vatNumber }),
    input.company.address.join(", "),
    fill(m.footerWhy, { site: host }),
  ]
    .filter(Boolean)
    .join("\n");
}
