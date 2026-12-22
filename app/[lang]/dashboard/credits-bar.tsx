import Link from "next/link";
import { creditBalance } from "@/modules/billing/server";
import { format, formatNumber } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/packs";
import teamCopy from "@/messages/dashboard-team";
import { buttonSecondary, navLinkClass } from "@/app/_components/site-chrome";

/** Pack credits on My codes: how many are left, where to use them, and the ZIP of all codes. */
export async function CreditsBar({ userId, hasCodes, canCreate, isOwner }: { userId: string; hasCodes: boolean; canCreate: boolean; isOwner: boolean }) {
  const [t, locale, to, credits, team] = await Promise.all([
    getMessages(messages),
    getLocale(),
    getHref(),
    creditBalance(userId),
    getMessages(teamCopy),
  ]);
  return (
    <>
      {credits > 0 || !isOwner ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-evergreen bg-evergreen-soft px-5 py-4">
          <p data-testid="credits-balance" data-balance={credits} className="text-evergreen-ink">{format(team.accountCredits, { count: formatNumber(locale, credits) })}</p>
          {canCreate && credits > 0 && <Link data-testid="make-account-codes" href={to("/dashboard/bulk")} className={buttonSecondary}>
            {t.credits.makeCodes}
          </Link>}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {hasCodes ? (
          <a href={to("/dashboard/export")} className="font-medium text-ink-soft underline underline-offset-4" download>
            {t.credits.downloadAll}
          </a>
        ) : null}
        {isOwner && credits === 0 ? (
          <Link data-testid="buy-code-packs" href={to("/packs")} className="font-medium text-ink-soft underline underline-offset-4">
            {t.credits.packsLink}
          </Link>
        ) : null}
      </div>
    </>
  );
}

export async function MakeManyLink() {
  const [t, to] = await Promise.all([getMessages(messages), getHref()]);
  return (
    <Link href={to("/dashboard/bulk")} className={navLinkClass}>
      {t.credits.makeMany}
    </Link>
  );
}
