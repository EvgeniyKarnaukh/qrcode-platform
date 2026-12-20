import "server-only";
import { listCodesForOwner, shortLinkFor } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";
import { escapeHtml } from "@/modules/notifications";
import { isEmailConfigured, sendEmail } from "@/modules/notifications/server";
import copy from "@/messages/emails/weekly-digest.en.ts";
import { buildDigest, lastFullWeek, weekChange, type DigestContent, type DigestWeek } from "../domain/digest.ts";
import { format, plural } from "@/modules/i18n";
import { dailyRows } from "./stats.ts";
import { markDigestSent, unsubscribeToken } from "./settings.ts";

const LOCALE = "en";

export interface DigestRunResult {
  week: string;
  recipients: number;
  sent: number;
  skipped: number;
  failed: number;
  configured: boolean;
}

/**
 * Sends last week's digest to every owner whose codes were scanned in the last
 * two weeks and who has not turned it off. Safe to run twice for the same week:
 * owners already marked for that week are skipped, and Resend drops a repeated
 * idempotency key.
 */
export async function sendWeeklyDigests(siteOrigin: string, now = new Date()): Promise<DigestRunResult> {
  const week = lastFullWeek(now);
  const result: DigestRunResult = { week: week.week, recipients: 0, sent: 0, skipped: 0, failed: 0, configured: isEmailConfigured() };
  if (!result.configured) return result;

  const { data: raw, error } = await serviceSupabase().rpc("analytics_digest_recipients", {
    p_since: week.previousFrom,
    p_week: week.week,
  });
  const data = raw as { user_id: string; email: string }[] | null;
  if (error) throw new Error(`digest recipients failed: ${error.message}`);
  result.recipients = data?.length ?? 0;

  for (const r of data ?? []) {
    try {
      const content = await digestFor(r.user_id, week, siteOrigin);
      if (content.total === 0 && content.previousTotal === 0) {
        result.skipped++;
        continue;
      }
      const email = renderDigest(content, week, siteOrigin, r.user_id);
      const sent = await sendEmail({ to: r.email, ...email, idempotencyKey: `digest-${week.week}-${r.user_id}` });
      // sendEmail throws when Resend rejects the email (caught below).
      if (sent.state === "sent") {
        await markDigestSent(r.user_id, week.week);
        result.sent++;
      } else {
        console.error(`[analytics] digest to ${r.user_id} skipped: ${sent.reason}`);
        result.failed++;
      }
    } catch (e) {
      console.error(`[analytics] digest for ${r.user_id} failed`, e);
      result.failed++;
    }
  }
  return result;
}

async function digestFor(userId: string, week: DigestWeek, siteOrigin: string): Promise<DigestContent> {
  const codes = (await listCodesForOwner(userId)).filter((c) => c.status === "active" || c.status === "archived");
  const rows = await dailyRows(codes.map((c) => c.id), week.previousFrom, week.to);
  const current = new Map<string, number>();
  const previous = new Map<string, number>();
  for (const row of rows) {
    const map = row.day >= week.from ? current : previous;
    map.set(row.codeId, (map.get(row.codeId) ?? 0) + row.scans);
  }
  return buildDigest(
    codes.map((c) => ({
      name: c.name ?? c.slug,
      link: shortLinkFor(siteOrigin, c.slug),
      scans: current.get(c.id) ?? 0,
      previous: previous.get(c.id) ?? 0,
    })),
  );
}

const dayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", timeZone: "UTC" });
const fmtDay = (day: string) => dayFormat.format(new Date(`${day}T00:00:00Z`));
const fmtNumber = (n: number) => new Intl.NumberFormat(LOCALE).format(n);

function changeText(current: number, previous: number): string {
  const change = weekChange(current, previous);
  if (change === null) return copy.changeNew;
  if (change === 0) return copy.changeSame;
  return format(change > 0 ? copy.changeUp : copy.changeDown, { percent: Math.abs(change) });
}

/** Plain, light HTML that renders in every mail client; the text part says the same. */
export function renderDigest(content: DigestContent, week: DigestWeek, siteOrigin: string, userId: string) {
  const origin = siteOrigin.replace(/\/+$/, "");
  const from = fmtDay(week.from);
  const to = fmtDay(week.to);
  const token = unsubscribeToken(userId);
  const unsubscribe = `${origin}/digest/unsubscribe?u=${userId}&t=${token}`;
  const oneClick = `${origin}/api/digest/unsubscribe?u=${userId}&t=${token}`;
  const dashboard = `${origin}/dashboard`;
  const subject = plural(LOCALE, content.total, copy.subject);
  const total = plural(LOCALE, content.total, copy.total);
  const change = changeText(content.total, content.previousTotal);
  const more = content.more > 0 ? plural(LOCALE, content.more, copy.more) : "";

  const rows = content.codes
    .map(
      (c) =>
        `<tr><td style="padding:8px 0;border-top:1px solid #e6e3dc">${escapeHtml(c.name)}<br><span style="color:#5b6272;font-size:13px">${escapeHtml(c.link)}</span></td>` +
        `<td style="padding:8px 0;border-top:1px solid #e6e3dc;text-align:right;font-weight:600">${fmtNumber(c.scans)}</td>` +
        `<td style="padding:8px 0 8px 16px;border-top:1px solid #e6e3dc;text-align:right;color:#5b6272">${fmtNumber(c.previous)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html><html lang="${LOCALE}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;background:#fbfaf7;color:#141b2b;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;font-size:16px;line-height:1.5">
<span style="display:none;max-height:0;overflow:hidden">${escapeHtml(format(copy.preheader, { from, to }))}</span>
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<h1 style="font-size:24px;margin:0 0 4px">${escapeHtml(copy.heading)}</h1>
<p style="margin:0 0 24px;color:#5b6272">${escapeHtml(format(copy.period, { from, to }))}</p>
<p style="margin:0;font-size:32px;font-weight:700">${escapeHtml(total)}</p>
<p style="margin:0 0 24px;color:#0a5c47">${escapeHtml(change)}</p>
<table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px">
<tr><th style="text-align:left;font-weight:500;color:#5b6272;padding-bottom:4px">${escapeHtml(copy.colCode)}</th><th style="text-align:right;font-weight:500;color:#5b6272">${escapeHtml(copy.colScans)}</th><th style="text-align:right;font-weight:500;color:#5b6272;padding-left:16px">${escapeHtml(copy.colBefore)}</th></tr>
${rows}
</table>
${more ? `<p style="color:#5b6272;font-size:14px">${escapeHtml(more)}</p>` : ""}
<p style="margin:28px 0"><a href="${dashboard}" style="display:inline-block;background:#0f7b5f;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:12px">${escapeHtml(copy.openStats)}</a></p>
<p style="color:#5b6272;font-size:13px;margin:0 0 8px">${escapeHtml(copy.privacy)}</p>
<p style="color:#5b6272;font-size:13px;margin:0">${escapeHtml(copy.why)} <a href="${unsubscribe}" style="color:#5b6272">${escapeHtml(copy.unsubscribe)}</a></p>
</div></body></html>`;

  const text = [
    copy.heading,
    format(copy.period, { from, to }),
    "",
    `${total}. ${change}.`,
    "",
    ...content.codes.map((c) => `${c.name} (${c.link}): ${fmtNumber(c.scans)} / ${fmtNumber(c.previous)}`),
    ...(more ? [more] : []),
    "",
    `${copy.openStats}: ${dashboard}`,
    "",
    copy.privacy,
    `${copy.why} ${copy.unsubscribe}: ${unsubscribe}`,
  ].join("\n");

  return {
    subject,
    html,
    text,
    headers: {
      "List-Unsubscribe": `<${oneClick}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
