import { getHref, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import messages from "@/messages/data-export";
import { buttonSecondary } from "@/app/_components/site-chrome";

/** Codex rule 5: the customer can take every code and order with them, any time. */
export async function YourData() {
  const [t, to] = await Promise.all([getMessages(messages), getHref()]);
  const user = await getCurrentUser();
  const account = user ? await getAccountContext(user.id, user.email) : null;
  const team = account && !account.isOwner;
  const full = account && hasPermission(account, "codes.read") && can(await getEntitlements(account.accountId), "full_export");
  return (
    <section
      id="your-data"
      aria-labelledby="your-data-title"
      className="flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-surface p-5 sm:p-7"
    >
      <h2 id="your-data-title" className="text-xl font-semibold">
        {team ? t.teamTitle : t.title}
      </h2>
      <p className="text-muted">{team ? t.teamText : t.text}</p>
      <div className="flex flex-wrap gap-3">
        <a href={to("/dashboard/export-data?format=csv")} download className={buttonSecondary}>
          {t.csv}
        </a>
        <a href={to("/dashboard/export-data?format=json")} download className={buttonSecondary}>
          {t.json}
        </a>
        {full ? <a data-testid="export-scans-csv" href={to("/dashboard/export-data?format=scans-csv")} download className={buttonSecondary}>{t.scansCsv}</a> : null}
      </div>
      <p className="text-sm text-muted">{team ? t.teamHint : t.csvHint}</p>
      {full ? <p className="text-sm text-muted">{t.fullHint}</p> :
        <p data-testid="full-export-note" className="text-sm text-muted">{t.fullNote} <a href={to("/pricing")} className="underline">{t.seePlans}</a></p>}
    </section>
  );
}
