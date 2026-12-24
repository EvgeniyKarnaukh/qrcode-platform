import { getHref, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import messages from "@/messages/data-export";
import { quietLinkClass, textLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { DataRow } from "./data-row";

/** Codex rule 5: the customer can take every code and order with them, any time. */
export async function YourData() {
  const [t, to] = await Promise.all([getMessages(messages), getHref()]);
  const user = await getCurrentUser();
  const account = user ? await getAccountContext(user.id, user.email) : null;
  const team = account && !account.isOwner;
  const full = account && hasPermission(account, "codes.read") && can(await getEntitlements(account.accountId), "full_export");
  return (
    <DataRow title={team ? t.teamTitle : t.title}>
      <p className="text-sm text-muted">{team ? t.teamText : t.text}</p>
      <div className="flex flex-col items-start">
        <a href={to("/dashboard/export-data?format=csv")} download className={quietLinkClass}>
          <Icon name="download" />{t.codesCsv}
        </a>
        <a href={to("/dashboard/export-data?format=json")} download className={quietLinkClass}>
          <Icon name="download" />{team ? t.codesJson : t.ordersJson}
        </a>
        {full ? <a data-testid="export-scans-csv" href={to("/dashboard/export-data?format=scans-csv")} download className={quietLinkClass}><Icon name="download" />{t.scanHistoryCsv}</a> :
          <p data-testid="full-export-note" className="text-sm text-muted">{t.fullNote} <a href={to("/pricing")} className={textLinkClass}>{t.seePlans}</a></p>}
      </div>
      <p className="text-sm text-muted">{t.teamHint}</p>
    </DataRow>
  );
}
