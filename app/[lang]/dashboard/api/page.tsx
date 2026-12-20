import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { apiUsageToday, listApiKeys, listWebhooks } from "@/modules/api/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { format, formatDate, formatNumber, formatParts } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import messages, { type ApiMessages } from "@/messages/api";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { CreateKeyForm, CreateWebhookForm, KeyActions, WebhookActions } from "./api-forms";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return { title: t.dashboard.metaTitle, robots: { index: false } };
}

export default async function ApiPage() {
  const [{ dashboard: t }, to] = await Promise.all([getMessages(messages), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {t.back}
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-8 px-6 py-12">
        <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
          <Content t={t} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Content({ t }: { t: ApiMessages["dashboard"] }) {
  const [user, locale, to] = await Promise.all([getCurrentUser(), getLocale(), getHref()]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/api"))}`);
  const account = await getAccountContext(user.id, user.email);
  const intro = (
    <p className="text-ink-soft">
      {formatParts(t.intro, { docs: <Link key="docs" href={to("/developers")}>{t.docsLink}</Link> })}
    </p>
  );
  if (!hasPermission(account, "api.manage")) return <>{intro}<p>{t.noRole}</p></>;
  const entitlements = await getEntitlements(account.accountId);
  if (!can(entitlements, "api")) {
    return (
      <>
        {intro}
        <p data-testid="api-not-included">{t.notIncluded}</p>
        <p>
          <Link href={to("/pricing")}>{t.seePlans}</Link>
        </p>
      </>
    );
  }
  const [keys, webhooks, usage] = await Promise.all([
    listApiKeys(account),
    listWebhooks(account),
    apiUsageToday(account.accountId),
  ]);
  const limit = entitlements.limits.apiRequestsPerDay;
  const date = (iso: string) => formatDate(locale, iso);
  const card = "flex flex-col gap-4 rounded-card border border-line bg-surface p-6";
  return (
    <>
      {intro}
      <p className="text-sm text-muted">
        {format(t.usage, { used: formatNumber(locale, usage), limit: formatNumber(locale, limit) })}
      </p>
      <section className={card}>
        <h2 className="font-display text-2xl font-semibold">{t.keysTitle}</h2>
        {keys.length === 0 ? <p className="text-muted">{t.keysEmpty}</p> : null}
        <ul className="flex flex-col divide-y divide-line">
          {keys.map((key) => (
            <li key={key.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="flex flex-col">
                <span className="font-medium">{key.name}</span>
                <span className="text-sm text-muted">
                  <span className="font-mono">{key.displayPrefix}…</span> ·{" "}
                  {key.lastUsedAt ? format(t.lastUsed, { date: date(key.lastUsedAt) }) : t.neverUsed}
                </span>
              </span>
              <KeyActions t={t} keyId={key.id} />
            </li>
          ))}
        </ul>
        <CreateKeyForm t={t} />
      </section>
      <section className={card}>
        <h2 className="font-display text-2xl font-semibold">{t.webhooksTitle}</h2>
        <p className="text-ink-soft">{t.webhooksIntro}</p>
        {webhooks.length === 0 ? <p className="text-muted">{t.webhooksEmpty}</p> : null}
        <ul className="flex flex-col divide-y divide-line">
          {webhooks.map((hook) => (
            <li key={hook.id} className="flex flex-col gap-2 py-3">
              <span className="break-all font-mono text-[14px]">{hook.url}</span>
              <span className="text-sm text-muted">
                {!hook.enabled ? `${t.off} · ` : null}
                {hook.lastDeliveryAt
                  ? format(t.lastDelivery, { date: date(hook.lastDeliveryAt), status: hook.lastStatus ?? 0 })
                  : null}
              </span>
              <WebhookActions t={t} id={hook.id} enabled={hook.enabled} />
            </li>
          ))}
        </ul>
        <CreateWebhookForm t={t} />
      </section>
    </>
  );
}
