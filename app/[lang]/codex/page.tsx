import type { Metadata } from "next";
import Link from "next/link";
import { format, formatDate, languageAlternates } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/codex";
import { buttonPrimary, buttonSecondary, navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { ShieldIcon } from "@/app/_components/free-generator";
import { CODEX_RULES, CODEX_UPDATED, RULE_STATUS_CLASS } from "@/app/_lib/codex";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getMessages(messages);
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: { canonical: "/codex", languages: languageAlternates("/codex") },
  };
}

export default async function CodexPage() {
  const [codex, to, locale] = await Promise.all([getMessages(messages), getHref(), getLocale()]);
  const t = codex.page;
  const liveCount = CODEX_RULES.filter((rule) => rule.status === "live").length;
  const updated = formatDate(locale, CODEX_UPDATED);

  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/pricing")} className={navLinkClass}>
          {t.navPricing}
        </Link>
        <Link href={to("/")} className={navLinkClass}>
          {t.navGenerator}
        </Link>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {t.navMyCodes}
        </Link>
      </SiteHeader>

      <main className="mx-auto flex w-full max-w-[900px] flex-col gap-12 px-6 py-14">
        <header className="flex flex-col gap-4">
          <span className="flex items-center gap-2 text-sm font-semibold tracking-wide text-evergreen-deep uppercase">
            <ShieldIcon size={20} />
            {t.eyebrow}
          </span>
          <h1 className="font-display text-4xl leading-tight font-semibold sm:text-5xl">{t.title}</h1>
          <p className="max-w-[720px] text-lg text-ink-soft">{t.lead}</p>
          <p className="text-muted">
            <strong className="text-ink">{format(t.summary, { live: liveCount })}</strong>{" "}
            {format(t.updated, { date: updated })}
          </p>
        </header>

        <ol className="flex flex-col gap-4">
          {CODEX_RULES.map((rule, index) => {
            const detail = codex.rules[rule.id];
            return (
              <li
                key={rule.id}
                id={rule.id}
                className="flex scroll-mt-4 gap-5 rounded-card border border-line bg-surface p-6 sm:p-7"
              >
                <span aria-hidden="true" className="w-8 flex-none font-display text-3xl font-semibold text-muted">
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <h2 className="text-xl font-semibold">{detail.title}</h2>
                    <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${RULE_STATUS_CLASS[rule.status]}`}>
                      {codex.status[rule.status]}
                    </span>
                  </div>
                  <p className="text-ink-soft">{detail.text}</p>
                  <dl className="mt-1 grid grid-cols-1 gap-x-6 gap-y-2 text-[15px] sm:grid-cols-[auto_1fr]">
                    <dt className="font-semibold">{t.nowLabel}</dt>
                    <dd className="text-muted">{detail.now}</dd>
                    {detail.next ? (
                      <>
                        <dt className="font-semibold">{t.nextLabel}</dt>
                        <dd className="text-muted">{detail.next}</dd>
                      </>
                    ) : null}
                  </dl>
                </div>
              </li>
            );
          })}
        </ol>

        <section aria-labelledby="if-we-close" className="flex flex-col gap-3">
          <h2 id="if-we-close" className="font-display text-2xl font-semibold">
            {t.continuity.title}
          </h2>
          <p className="max-w-[720px] text-ink-soft">{t.continuity.lead}</p>
          <ol className="flex max-w-[720px] list-decimal flex-col gap-2 pl-6 text-ink-soft">
            {t.continuity.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="max-w-[720px] text-sm text-muted">{t.continuity.status}</p>
        </section>

        <section aria-labelledby="why" className="flex flex-col gap-3 rounded-card bg-evergreen-soft p-7 sm:p-9">
          <h2 id="why" className="font-display text-2xl font-semibold text-evergreen-deep">
            {t.whyTitle}
          </h2>
          <p className="max-w-[720px] text-evergreen-ink">{t.whyText}</p>
        </section>

        <section aria-labelledby="check" className="flex flex-col gap-4">
          <h2 id="check" className="font-display text-2xl font-semibold">
            {t.checkTitle}
          </h2>
          <p className="text-ink-soft">{t.checkText}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={to("/support")} className={buttonPrimary}>
              {t.support}
            </Link>
            <Link href={to("/dashboard#your-data")} className={buttonSecondary}>
              {t.export}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
