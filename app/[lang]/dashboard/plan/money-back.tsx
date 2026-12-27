import type { CancelMessages } from "@/messages/cancel";
import type { CancellationQuote } from "@/modules/billing";
import { format, plural, type Locale } from "@/modules/i18n";
import { formatMoney } from "@/modules/notifications";
import { accountHeading } from "@/app/_components/chrome-classes";

/** How the refund is worked out, line by line, and what stops. */
export function MoneyBack({ quote, pack, locale, t }: { quote: CancellationQuote; pack: boolean; locale: Locale; t: CancelMessages["money"] }) {
  const money = (cents: number) => formatMoney(cents, quote.currency, locale === "en" ? "en-IE" : locale);
  const used = {
    nothing: null,
    codes: format(pack ? t.madeCodes : t.usedCodes, { used: quote.used, codes: quote.codes }),
    days: format(t.usedDays, { days: quote.days, total: quote.periodDays }),
    mixed: t.usedMixed,
  }[quote.basis];
  const line = "flex justify-between gap-3 py-4 text-[17px]";
  const unused = quote.codes - quote.used;
  return <>
    <h1 className={accountHeading}>{format(t.title, { amount: money(quote.refund) })}</h1>
    <dl data-testid="cancel-sum" data-refund={quote.refund} className="mt-6 divide-y divide-line border-y border-line">
      <div className={line}><dt>{t.paid}</dt><dd className="shrink-0 tabular-nums">{money(quote.paid)}</dd></div>
      {used && <div className={line}><dt>{used}</dt><dd className="shrink-0 tabular-nums">−{money(quote.kept)}</dd></div>}
      <div className={`${line} font-semibold`}><dt>{t.back}</dt><dd data-testid="cancel-refund" className="shrink-0 tabular-nums">{money(quote.refund)}</dd></div>
    </dl>
    <p className="mt-5">
      {[quote.used > 0 && plural(locale, quote.used, t.codesStay), !pack && t.toolsStop, unused > 0 && plural(locale, unused, t.creditsGone)].filter(Boolean).join(" ")}
    </p>
  </>;
}
