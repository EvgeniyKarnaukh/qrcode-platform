import "server-only";
import { listPageLinks } from "@/modules/pages/server";
import { listWorkingLinkCodes } from "@/modules/codes/server";
import { lookupLinks, recordChecks, isLinkCheckConfigured } from "./link-check.ts";
import { pauseCode } from "./moderation.ts";
import { countOpenReports } from "./reports.ts";
import { adminAlertEmail, fill, sendEmail, siteOrigin } from "./notify.ts";

/**
 * Daily: a page that was safe at creation can be hacked later. Every working
 * link code is checked again; a code Google flags is paused and its owner told.
 * Also sends the admin the daily summary of open reports.
 */
export async function runDailySafetyJob(options: { maxCodes?: number } = {}) {
  const max = options.maxCodes ?? 20_000;
  let checked = 0;
  let paused = 0;
  let errors = 0;

  if (isLinkCheckConfigured()) {
    for (const list of [listWorkingLinkCodes, listPageLinks]) {
      let after: string | null = null;
      let checkedKind = 0;
      while (checkedKind < max) {
        const rows: {id:string;destination:string|null;private?:boolean}[] = await list(after, 200);
        if (!rows.length) break;
        after = rows[rows.length - 1].id;
        const page = rows.filter(c => c.destination);
        if (!page.length) continue;

        const urls = [...new Set(page.map((c) => c.destination!).filter(Boolean))];
        const verdicts = await lookupLinks(urls);
        const unsafe = page.filter((c) => verdicts.get(c.destination!)?.verdict === "unsafe");
        // Keep the log small: store problems only, plus a count in the summary.
        await recordChecks(
          page
            .filter((c) => verdicts.get(c.destination!)?.verdict !== "safe")
            .map((c) => ({ url: c.destination!, codeId: c.id, verdict: verdicts.get(c.destination!)!, privateLink:c.private })),
          "recheck",
        );
        for (const c of unsafe) {
          const v = verdicts.get(c.destination!);
          const result = await pauseCode({
            codeId: c.id,
            reason: "link_check",
            actorId: null,
            threats: v?.verdict === "unsafe" ? v.threats : [],
            note: "Paused automatically by the daily Google check.",
          });
          if (result.ok) paused++;
        }
        errors += page.filter((c) => verdicts.get(c.destination!)?.verdict === "error").length;
        checked += page.length;
        checkedKind += page.length;
      }
    }
  }

  const reports = await countOpenReports();
  await sendEmail(
    adminAlertEmail(),
    fill("adminDigestSubject", { open: reports.open, overdue: reports.overdue }),
    fill("adminDigestBody", {
      open: reports.open,
      overdue: reports.overdue,
      checked,
      paused,
      errors,
      adminUrl: `${siteOrigin()}/admin`,
    }),
  );
  return { checked, paused, errors, linkCheckConfigured: isLinkCheckConfigured(), ...reports };
}
