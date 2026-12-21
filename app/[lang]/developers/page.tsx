import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_PLANS } from "@/modules/entitlements";
import { format, formatNumber, localizedAlternates } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/api";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { SAMPLES } from "./samples";

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getMessages(messages), getLocale()]);
  return {
    title: t.docs.metaTitle,
    description: t.docs.metaDescription,
    alternates: localizedAlternates(locale, "/developers"),
  };
}

const ENDPOINTS = [
  { method: "GET", path: "/api/v1/account", key: "account" },
  { method: "GET", path: "/api/v1/codes", key: "list" },
  { method: "POST", path: "/api/v1/codes", key: "create" },
  { method: "GET", path: "/api/v1/codes/{id}", key: "get" },
  { method: "PATCH", path: "/api/v1/codes/{id}", key: "update" },
  { method: "GET", path: "/api/v1/codes/{id}/scans", key: "scans" },
] as const;

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-control border border-line bg-surface p-4 font-mono text-[13px] leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

export default async function DevelopersPage() {
  const [{ docs: t }, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  const section = "flex flex-col gap-3";
  const h2 = "font-display text-2xl font-semibold";
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-10 px-6 py-14">
        <header className="flex flex-col gap-4">
          <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
          <p className="text-lg text-ink-soft">{t.lead}</p>
          <p>
            <a href="/api/v1/openapi.json">{t.openapi}</a>
          </p>
        </header>
        <section className={section}>
          <h2 className={h2} data-testid="api-auth-title">{t.authTitle}</h2>
          <p>{t.authText}</p>
          <Code>{SAMPLES.auth}</Code>
        </section>
        <section className={section}>
          <h2 className={h2}>{t.limitsTitle}</h2>
          <p>{format(t.limitsText, { limit: formatNumber(locale, DEFAULT_PLANS.agency.limits.apiRequestsPerDay) })}</p>
        </section>
        <section className={section}>
          <h2 className={h2}>{t.promiseTitle}</h2>
          <p>{t.promiseText}</p>
        </section>
        <section className={section}>
          <h2 className={h2}>{t.endpointsTitle}</h2>
          <dl className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
            {ENDPOINTS.map((e) => (
              <div key={`${e.method} ${e.path}`} className="flex flex-col gap-1 px-5 py-4">
                <dt className="font-mono text-[14px]">
                  <span className="font-semibold">{e.method}</span> {e.path}
                </dt>
                <dd className="text-ink-soft">{t.endpoints[e.key]}</dd>
              </div>
            ))}
          </dl>
          <Code>{SAMPLES.create}</Code>
          <Code>{SAMPLES.update}</Code>
        </section>
        <section className={section}>
          <h2 className={h2}>{t.errorsTitle}</h2>
          <p>{t.errorsText}</p>
        </section>
        <section className={section}>
          <h2 className={h2}>{t.webhooksTitle}</h2>
          <p>{t.webhooksText}</p>
          <h3 className="font-semibold">{t.verifyTitle}</h3>
          <Code>{SAMPLES.verify}</Code>
        </section>
        <p>
          <Link href={to("/pricing")} className={buttonPrimary}>
            {t.cta}
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
