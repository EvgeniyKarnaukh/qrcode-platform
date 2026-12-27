import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { format, formatDate } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/codex";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { pageHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { CODEX_RULES, CODEX_UPDATED } from "@/app/_lib/codex";
import { WriteToUs } from "../help/help-rows";
import { OpenRuleAnchor } from "./open-rule-anchor";

export function generateMetadata() {
  return seoMetadata("/codex");
}

export default async function CodexPage() {
  const [codex, to, locale] = await Promise.all([getMessages(messages), getHref(), getLocale()]);
  const t = codex.page;
  const liveCount = CODEX_RULES.filter((rule) => rule.status === "live").length;
  const updated = formatDate(locale, CODEX_UPDATED);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/codex" />
      <SiteHeader currentPath="/codex" />
      <main className="mx-auto flex w-full max-w-[824px] flex-col gap-9 px-5 pt-8 pb-12 md:px-8 md:pt-[72px] md:pb-[88px] [overflow-wrap:anywhere]">
        <header className="space-y-3">
          <h1 className={pageHeading}>{t.title}</h1>
          <p className="text-lg text-muted">{t.lead}</p>
          <p className="text-muted"><strong className="text-ink">{format(t.summary, { live: liveCount })}</strong>{" "}{format(t.updated, { date: updated })}</p>
        </header>
        <OpenRuleAnchor />
        <ol>
          {CODEX_RULES.map((rule, index) => {
            const detail = codex.rules[rule.id];
            return (
              <li key={rule.id} className="border-b border-line">
                <details data-testid="codex-rule" className="public-details">
                  <summary data-testid="codex-summary" className="flex cursor-pointer items-start gap-3 py-4">
                    <span aria-hidden="true" className="w-8 shrink-0 font-display text-2xl font-semibold text-evergreen">{index + 1}</span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h2 className="text-lg font-semibold leading-snug">{detail.title}</h2>
                      <p className="text-[15px] text-muted">{detail.text}</p>
                    </div>
                    <span className="flex shrink-0 items-center justify-end gap-2">
                      {rule.status === "live" ? <span className="text-evergreen"><Icon name="check" /><span className="sr-only">{codex.status.live}</span></span> :
                        <span className={"max-w-[96px] rounded-[14px] bg-alert-soft px-2 py-1 text-center text-xs font-medium text-ink sm:max-w-none"}>{codex.status[rule.status]}</span>}
                      <Icon name="chevron-down" className="details-chevron text-muted" />
                    </span>
                  </summary>
                  <dl id={rule.id} className="scroll-mt-5 grid gap-2 pb-5 pl-11 text-[15px] sm:grid-cols-[auto_1fr] sm:gap-x-5">
                    <dt className="font-semibold">{t.nowLabel}</dt>
                    <dd className="text-muted">{detail.now}</dd>
                    {detail.next ? <><dt className="font-semibold">{t.nextLabel}</dt><dd className="text-muted">{detail.next}</dd></> : null}
                  </dl>
                </details>
              </li>
            );
          })}
        </ol>
        <section aria-labelledby="if-we-close" className="space-y-3">
          <h2 id="if-we-close" className="font-display text-[26px] font-semibold">{t.continuity.title}</h2>
          <p className="text-muted">{t.continuity.lead}</p>
          <details data-testid="codex-continuity" className="public-details rounded-2xl border border-line px-4">
            <summary data-testid="codex-plan-summary" className="flex min-h-14 cursor-pointer items-center justify-between gap-3 py-2 font-medium">
              {format(t.planSteps, { count: t.continuity.steps.length })}<Icon name="chevron-down" className="details-chevron text-muted" />
            </summary>
            <ol className="list-decimal space-y-2 pl-6">{t.continuity.steps.map(step => <li key={step}>{step}</li>)}</ol>
            <p className="py-4 text-[15px] text-muted">{t.continuity.status}</p>
          </details>
        </section>
        <section aria-labelledby="why" className="space-y-3">
          <h2 id="why" className="font-display text-[26px] font-semibold">{t.whyTitle}</h2>
          <p className="text-muted">{t.whyText}</p>
        </section>
        <WriteToUs href={to("/support")} write={t.checkTitle} writeText={t.checkText} />
      </main>
      <SiteFooter />
    </div>
  );
}
