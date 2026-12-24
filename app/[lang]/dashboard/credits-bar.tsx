import Link from "next/link";
import { creditBalance } from "@/modules/billing/server";
import { format, formatNumber } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/packs";
import teamCopy from "@/messages/dashboard-team";
import { buttonPrimary, navLinkClass, quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";

/** Pack credits on My codes: how many are left, where to use them, or where to buy more. */
export async function CreditsBar({ userId, canCreate, isOwner }: { userId: string; canCreate: boolean; isOwner: boolean }) {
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
        <div className="flex flex-wrap items-center justify-between gap-1 rounded-card border border-evergreen bg-evergreen-soft py-2.5 pe-2 ps-4">
          <p data-testid="credits-balance" data-balance={credits} className="text-evergreen-ink">{format(team.accountCredits, { count: formatNumber(locale, credits) })}</p>
          {canCreate && credits > 0 && <Link data-testid="make-account-codes" href={to("/dashboard/bulk")} className={`${buttonPrimary} min-h-12! gap-2 px-3!`}>
            <Icon name="plus" />{t.credits.makeCodes}
          </Link>}
        </div>
      ) : null}
      {isOwner && credits === 0 ? (
          <Link data-testid="buy-code-packs" href={to("/packs")} className={quietLinkClass}>
            {t.credits.packsLink}<Icon name="chevron-right" />
          </Link>
      ) : null}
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
