/**
 * Building blocks for branded emails. Email clients ignore most CSS, so everything is
 * table layout with inline styles, 600 px wide, system fonts, and colours from the
 * site's design system. Every string that goes in is escaped here, once.
 */

export const EMAIL_COLORS = {
  ground: "#F6FBFA",
  surface: "#FFFFFF",
  ink: "#0B2A3B",
  inkSoft: "#2C4857",
  muted: "#435C69",
  line: "#D5E6E3",
  evergreen: "#0B6B66",
  evergreenDeep: "#08504C",
  evergreenSoft: "#DDF3EF",
  alertSoft: "#F6E6DF",
  alert: "#A3401B",
} as const;

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif";
const C = EMAIL_COLORS;
/** The tortoise mark, 3x. A PNG because email clients do not show SVG. Never move or rename the file: sent emails load it. */
const LOGO_URL = "https://lifetimeqrcode.com/brand/email-logo.png";

/** Marks a string as already-safe HTML so helpers do not escape it twice. */
export interface SafeHtml {
  readonly __html: string;
}

export const raw = (html: string): SafeHtml => ({ __html: html });

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Content = string | SafeHtml | null | undefined | false;

/** Escapes text, passes SafeHtml through, drops empty parts. */
export function html(...parts: Content[]): SafeHtml {
  return raw(parts.map((part) => (!part ? "" : typeof part === "string" ? escapeHtml(part) : part.__html)).join(""));
}

/** Fills {name} placeholders. Values are plain text; escaping happens where it is used. */
export function fill(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** Only http(s) and mailto links, and Supabase template tags, go into href. */
function safeHref(url: string): string {
  return /^(https?:|mailto:|\{\{ ?\.[A-Za-z]+ ?\}\}$)/.test(url) ? escapeHtml(url) : "#";
}

export function heading(text: string): SafeHtml {
  return raw(
    `<h1 style="margin:0 0 12px;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:700;color:${C.ink}">${escapeHtml(text)}</h1>`,
  );
}

export function paragraph(content: Content, options: { muted?: boolean; small?: boolean } = {}): SafeHtml {
  const size = options.small ? 13 : 16;
  const color = options.muted ? C.muted : C.inkSoft;
  return raw(
    `<p style="margin:0 0 16px;font-family:${FONT};font-size:${size}px;line-height:1.55;color:${color}">${html(content).__html}</p>`,
  );
}

export function badge(text: string): SafeHtml {
  return raw(
    `<p style="margin:0 0 16px"><span style="display:inline-block;padding:4px 12px;border-radius:999px;background:${C.evergreenSoft};color:${C.evergreenDeep};font-family:${FONT};font-size:13px;font-weight:600">${escapeHtml(text)}</span></p>`,
  );
}

export function notice(text: string): SafeHtml {
  return raw(
    `<p style="margin:0 0 16px;padding:10px 14px;border-radius:10px;background:${C.alertSoft};color:${C.alert};font-family:${FONT};font-size:14px;font-weight:600">${escapeHtml(text)}</p>`,
  );
}

export function button(label: string, url: string): SafeHtml {
  return raw(
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px"><tr>` +
      `<td style="border-radius:12px;background:${C.ink}">` +
      `<a href="${safeHref(url)}" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:16px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:12px">${escapeHtml(label)}</a>` +
      `</td></tr></table>`,
  );
}

export function link(label: string, url: string): SafeHtml {
  // A printed address (sign-in links are long) must wrap anywhere, or it widens the email on phones.
  const wrap = label === url ? ";word-break:break-all" : "";
  return raw(`<a href="${safeHref(url)}" style="color:${C.evergreenDeep};text-decoration:underline${wrap}">${escapeHtml(label)}</a>`);
}

export function image(src: string, alt: string, size: number): SafeHtml {
  return raw(
    `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" width="${size}" height="${size}" style="display:block;width:${size}px;height:${size}px;border:0;outline:none;image-rendering:pixelated">`,
  );
}

/** A framed card, used for the code picture and the receipt. */
export function card(...content: Content[]): SafeHtml {
  return raw(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;border:1px solid ${C.line};border-radius:16px;background:${C.surface}"><tr><td style="padding:20px 22px">${html(...content).__html}</td></tr></table>`,
  );
}

/** Label/value rows. `strong` rows are totals. */
export function rows(items: { label: string; value: Content; strong?: boolean; top?: boolean }[]): SafeHtml {
  const body = items
    .map((item) => {
      const weight = item.strong ? 700 : 400;
      const border = item.top ? `border-top:1px solid ${C.line};` : "";
      const pad = item.top ? "10px 0 4px" : "4px 0";
      return (
        `<tr><td style="${border}padding:${pad};font-family:${FONT};font-size:14px;color:${C.muted};vertical-align:top;font-weight:${weight}">${escapeHtml(item.label)}</td>` +
        `<td style="${border}padding:${pad};padding-left:12px;font-family:${FONT};font-size:14px;color:${C.ink};text-align:right;vertical-align:top;font-weight:${weight};word-break:break-word">${html(item.value).__html}</td></tr>`
      );
    })
    .join("");
  return raw(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table>`);
}

export function subheading(text: string): SafeHtml {
  return raw(
    `<h2 style="margin:0 0 10px;font-family:${FONT};font-size:17px;line-height:1.3;font-weight:700;color:${C.ink}">${escapeHtml(text)}</h2>`,
  );
}

export function list(items: string[]): SafeHtml {
  const li = items
    .map((item) => `<li style="margin:0 0 6px">${escapeHtml(item)}</li>`)
    .join("");
  return raw(
    `<ol style="margin:0 0 16px;padding-left:22px;font-family:${FONT};font-size:15px;line-height:1.5;color:${C.inkSoft}">${li}</ol>`,
  );
}

export function lines(values: string[]): SafeHtml {
  return raw(values.map(escapeHtml).join("<br>"));
}

/**
 * The whole email: hidden preheader (the preview line in the inbox), brand bar,
 * white content card, and small print under it.
 */
export function emailDocument(input: {
  title: string;
  preheader: string;
  brand: string;
  body: SafeHtml;
  footer: SafeHtml;
  lang?: string;
}): string {
  return (
    `<!doctype html><html lang="${escapeHtml(input.lang ?? "en")}"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">` +
    `<meta name="supported-color-schemes" content="light"><title>${escapeHtml(input.title)}</title></head>` +
    `<body style="margin:0;padding:0;background:${C.ground}">` +
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(input.preheader)}</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.ground}"><tr><td align="center" style="padding:28px 12px">` +
    `<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">` +
    `<tr><td style="padding:0 8px 18px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>` +
    `<td style="width:40px;height:40px;vertical-align:middle"><img src="${LOGO_URL}" alt="" width="40" height="40" style="display:block;width:40px;height:40px;border:0"></td>` +
    `<td style="padding-left:10px;font-family:${FONT};font-size:17px;font-weight:700;color:${C.ink}">${escapeHtml(input.brand)}</td>` +
    `</tr></table></td></tr>` +
    `<tr><td style="background:${C.surface};border:1px solid ${C.line};border-radius:20px;padding:32px 28px">${input.body.__html}</td></tr>` +
    `<tr><td style="padding:20px 8px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted}">${input.footer.__html}</td></tr>` +
    `</table></td></tr></table></body></html>`
  );
}

/** Plain-text part: required by many spam filters and read by some people. */
export function plainText(blocks: (string | null | undefined | false)[]): string {
  return blocks.filter((block): block is string => Boolean(block)).join("\n\n") + "\n";
}
