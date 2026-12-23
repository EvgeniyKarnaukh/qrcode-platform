import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter, SiteHeader, navLinkClass } from "@/app/_components/site-chrome";
import { seoMetadata } from "@/app/_lib/seo";
import messages, { type DomainsMessages } from "@/messages/domains";
import { getCurrentUser } from "@/modules/auth/server";
import { listDomains } from "@/modules/domains/server";
import { format, formatNumber, plural } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { AddDomainForm, DomainCard, ResetAddresses } from "./domain-forms";

export function generateMetadata() {
  return seoMetadata("/dashboard/domains");
}

export default async function DomainsPage() {
  const [t, to] = await Promise.all([getMessages(messages), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={navLinkClass}>{t.back}</Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-1 flex-col gap-6 px-4 sm:px-6 py-10">
        <h1 className="font-display text-4xl font-semibold">{t.heading}</h1>
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
          <Domains t={t} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Domains({ t }: { t: DomainsMessages }) {
  const [user, to, locale] = await Promise.all([getCurrentUser(), getHref(), getLocale()]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/domains"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await listDomains(account);
  if (!result.ok) return <p role="alert">{t.errors[result.error]}</p>;
  const { included, editable, limit, domains } = result.view;
  const inUse = domains.some((d) => d.codes > 0);

  return (
    <>
      <p className="text-ink-soft">{t.intro}</p>
      {!included && (
        <p data-testid="domains-note" className="text-muted">
          {t.upgrade} <Link href={to("/pricing")} className="underline">{t.plans}</Link>
        </p>
      )}
      {(included || domains.length > 0) && (
        <p data-testid="domains-promise" className="rounded-card border border-line-strong bg-surface p-5">{t.promise}</p>
      )}
      {included && (
        <p data-testid="domains-usage" className="font-medium">
          {format(t.used, { used: formatNumber(locale, domains.length), limit: formatNumber(locale, limit) })}
        </p>
      )}
      {domains.length > 0 && (
        <ul className="flex flex-col gap-4">
          {domains.map((d) => (
            <DomainCard key={d.id} domain={d} codesText={plural(locale, d.codes, t.codesUsing)} locale={locale} manage={editable} included={included} t={t} />
          ))}
        </ul>
      )}
      {!editable ? (
        <p className="text-muted">{t.readOnly}</p>
      ) : (
        <>
          {inUse && <ResetAddresses locale={locale} t={t} />}
          {included && (domains.length >= limit ? <p data-testid="domains-full" className="text-muted">{t.full}</p> : <AddDomainForm t={t} />)}
        </>
      )}
    </>
  );
}
