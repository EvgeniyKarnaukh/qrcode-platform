import { createHash } from "node:crypto";
import type { HostedContent } from "@/modules/codes";
import type { HostedMessages } from "@/messages/hosted";
import { href, type Locale } from "@/modules/i18n";

/**
 * The page a paid non-link code opens (ADR 0012): one screen, no scripts except the
 * copy button, works on any phone. In the language the phone asks for (Accept-Language).
 * `branded` false leaves our name out (Agency plan); the "Report this code" link always stays.
 */
const esc = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

const button = (href: string, label: string, primary = true) =>
  `<a class="btn${primary ? "" : " alt"}" href="${esc(href)}">${esc(label)}</a>`;

const row = (label: string, value: string, copy?: string) =>
  value
    ? `<div class="row"><span class="label">${esc(label)}</span><span class="value">${esc(value)}</span>${
        copy ? `<button type="button" class="copy" data-copy="${esc(value)}">${esc(copy)}</button>` : ""
      }</div>`
    : "";

function body(content: Exclude<HostedContent, { type: "whatsapp" | "location" }>, slug: string, name: string | null, t: HostedMessages): { title: string; html: string } {
  switch (content.type) {
    case "text":
      return { title: name || t.textTitle, html: `<p class="text">${esc(content.text).replace(/\n/g, "<br>")}</p>` };
    case "wifi":
      return {
        title: t.wifiTitle,
        html:
          row(t.wifiNetwork, content.ssid, t.copy) +
          (content.security === "nopass" ? `<p>${esc(t.wifiOpen)}</p>` : row(t.wifiPassword, content.password, t.copy)) +
          `<p class="muted">${esc(t.wifiHelp)}</p>`,
      };
    case "vcard": {
      const fullName = [content.firstName, content.lastName].filter(Boolean).join(" ") || content.company;
      return {
        title: fullName || t.contactTitle,
        html:
          (fullName && content.company && fullName !== content.company ? `<p class="lead">${esc(content.company)}</p>` : "") +
          row(t.phone, content.phone) +
          row(t.email, content.email) +
          row(t.website, content.website) +
          button(`/qr/${slug}?download=vcf`, t.saveContact) +
          (content.phone ? button(`tel:${content.phone}`, t.call, false) : "") +
          (content.email ? button(`mailto:${content.email}`, t.writeEmail, false) : "") +
          (/^https:\/\//.test(content.website) ? button(content.website, t.openWebsite, false) : ""),
      };
    }
    case "email":
      return {
        title: t.emailTitle,
        html: row(t.to, content.to) + row(t.subject, content.subject) + row(t.message, content.body) + button(content.href, t.writeEmail),
      };
    case "phone":
      return { title: t.phoneTitle, html: row(t.phone, content.phone) + button(content.href, t.call) };
    case "sms":
      return { title: t.smsTitle, html: row(t.phone, content.phone) + row(t.message, content.message) + button(content.href, t.sendSms) };
  }
}

export function hostedPage(content: Exclude<HostedContent, { type: "whatsapp" | "location" }>, slug: string, name: string | null, lang: Locale, t: HostedMessages, branded = true): Response {
  const { title, html } = body(content, slug, name, t);
  const script = `document.addEventListener("click",function(e){var b=e.target.closest("[data-copy]");if(!b)return;navigator.clipboard&&navigator.clipboard.writeText(b.getAttribute("data-copy")).then(function(){b.textContent=${JSON.stringify(t.copied)}})})`;
  const doc = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${esc(title)}</title><style>
body{font-family:system-ui,-apple-system,sans-serif;max-width:32rem;margin:0 auto;padding:8vh 1.25rem 3rem;line-height:1.5;color:#0b2a3b;background:#f6fbfa}
h1{font-size:1.75rem;margin:0 0 1rem}.lead{font-size:1.1rem;margin:-.5rem 0 1rem;color:#2c4857}.text{font-size:1.15rem;white-space:normal;word-wrap:break-word}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .75rem;padding:.85rem 0;border-bottom:1px solid #d5e6e3}.label{flex:0 0 100%;font-size:.85rem;color:#435c69}.value{font-size:1.15rem;font-weight:600;word-break:break-all;flex:1}
.btn{display:block;margin-top:1rem;padding:1rem;border-radius:12px;background:#0b6b66;color:#fff;text-align:center;font-weight:600;text-decoration:none;font-size:1.05rem}.btn.alt{background:#fff;color:#0b2a3b;border:1px solid #64817d}
.copy{padding:.5rem .85rem;border-radius:10px;border:1px solid #64817d;background:#fff;font:inherit;font-size:.9rem;cursor:pointer}.muted{color:#435c69;font-size:.95rem;margin-top:1rem}
a:focus-visible,button:focus-visible{outline:3px solid #0b6b66;outline-offset:2px}
footer{margin-top:2.5rem;font-size:.8rem;color:#435c69}footer a{color:inherit}
</style></head><body><main data-testid="hosted-${content.type === "vcard" ? "contact" : content.type}"><h1>${esc(title)}</h1>${html}</main><footer>${branded ? `${esc(t.footer)} ` : ""}<a href="https://lifetimeqrcode.com${href(lang, "/report")}?code=${encodeURIComponent(slug)}" rel="nofollow">${esc(t.report)}</a></footer><script>${script}</script></body></html>`;
  return new Response(doc, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${scriptHash(script)}'; img-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`,
    },
  });
}

const scriptHash = (script: string) => createHash("sha256").update(script).digest("base64");

/** The contact as a .vcf file ("Save contact" button). */
export function vcardFile(vcard: string, name: string | null): Response {
  const file = (name || "contact").replace(/[^\w.-]+/g, "-").slice(0, 60) || "contact";
  return new Response(vcard.endsWith("\r\n") ? vcard : `${vcard}\r\n`, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${file}.vcf"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
