import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { DEFAULT_PLANS } from "@/modules/entitlements";
import { format, formatNumber } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import connectionCopy from "@/messages/connections";
import {requestEvent} from "@/modules/connections";
import messages from "@/messages/api";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { pageHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { CopySample } from "./copy-sample";
import { ErrorTable } from "./error-table";
import { SAMPLES } from "./samples";

export function generateMetadata() {
  return seoMetadata("/developers");
}

const ENDPOINTS = [
  { method: "GET", path: "/api/v1/account", key: "account" },
  { method: "GET", path: "/api/v1/codes", key: "list" },
  { method: "POST", path: "/api/v1/codes", key: "create" },
  { method: "GET", path: "/api/v1/codes/{id}", key: "get" },
  { method: "PATCH", path: "/api/v1/codes/{id}", key: "update" },
  { method: "GET", path: "/api/v1/codes/{id}/scans", key: "scans" },
] as const;

function Code({ children, copy, copied, language = "cURL" }: { children: string; copy: string; copied: string; language?: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-ink text-[#e8f4f2]">
      <div className="flex items-center justify-between gap-2 px-4 pt-2 text-sm"><span>{language}</span><CopySample sample={children} copy={copy} copied={copied} /></div>
      <pre data-testid="api-code-sample" tabIndex={0} className="max-w-full overflow-x-auto p-4 font-mono text-sm leading-relaxed"><code>{children}</code></pre>
    </div>
  );
}

export default async function DevelopersPage() {
  const [{ docs: t, dashboard }, locale, to, connections] = await Promise.all([getMessages(messages), getLocale(), getHref(), getMessages(connectionCopy)]);
  const section = "flex min-w-0 scroll-mt-5 flex-col gap-3";
  const h2 = "font-display text-[26px] font-semibold";
  const sections = [
    ["authentication", t.authTitle], ["endpoints", t.endpointsTitle], ["limits", t.limitsTitle],
    ["errors", t.errorsTitle], ["webhooks", t.webhooksTitle], ["promise", t.promiseTitle],
  ];
  const labels = { copy: dashboard.copy, copied: dashboard.copied };
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/developers" />
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] px-5 pt-8 pb-12 md:px-8 md:pt-[72px] md:pb-[88px] lg:px-[60px] [overflow-wrap:anywhere]">
        <header className="mb-9 max-w-[760px] space-y-4">
          <h1 className={pageHeading}>{t.title}</h1>
          <p className="text-lg text-muted">{t.lead}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={to("/pricing#subs")} className={`${buttonPrimary} w-full sm:w-auto`}>{t.cta}</Link>
            <a href="/api/v1/openapi.json" className="flex min-h-11 items-center gap-2 text-evergreen underline underline-offset-4">{t.openapi}<Icon name="send" /></a>
          </div>
        </header>
        <div className="grid min-w-0 gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label={t.title} className="hidden self-start lg:sticky lg:top-5 lg:block">
            {sections.map(([id, title]) => <a key={id} href={`#${id}`} className="flex min-h-11 items-center border-b border-line py-2 text-[15px]">{title}</a>)}
          </nav>
          <div className="flex min-w-0 flex-col gap-9">
            <section id="authentication" className={section}>
              <h2 className={h2} data-testid="api-auth-title">{t.authTitle}</h2>
              <p>{t.authText}</p>
              <Code {...labels}>{SAMPLES.auth}</Code>
            </section>
            <section id="endpoints" className={section}>
              <h2 className={h2}>{t.endpointsTitle}</h2>
              <p className="text-muted">{format(t.basePath, { base: "https://lifetimeqrcode.com/api/v1" })}</p>
              <div className="min-w-0">{ENDPOINTS.map(e => (
                <details key={e.key} data-testid="api-endpoint" className="public-details border-b border-line">
                  <summary data-testid="api-endpoint-summary" className="flex min-h-14 cursor-pointer items-center gap-3 py-3 font-mono text-sm">
                    <span className="font-semibold text-evergreen-deep">{e.method}</span><span className="min-w-0 flex-1">{e.path.slice("/api/v1".length)}</span><Icon name="chevron-down" className="details-chevron text-muted" />
                  </summary>
                  <div className="min-w-0 space-y-3 pb-4">
                    <p className="text-muted">{t.endpoints[e.key]}</p>
                    {e.key === "create" || e.key === "update" ? <Code {...labels}>{SAMPLES[e.key]}</Code> : null}
                  </div>
                </details>
              ))}</div>
            </section>
            <section id="limits" className={section}>
              <h2 className={h2}>{t.limitsTitle}</h2>
              <p>{format(t.limitsText, { limit: formatNumber(locale, DEFAULT_PLANS.agency.limits.apiRequestsPerDay) })}</p>
            </section>
            <section id="errors" className={section}>
              <h2 className={h2}>{t.errorsTitle}</h2>
              <p>{format(t.errorsIntro, { body: "{ error: { code, message } }" })}</p>
              <ErrorTable status={t.statusLabel} code={t.codeLabel} />
            </section>
            <section id="webhooks" className={section}>
              <h2 className={h2}>{t.webhooksTitle}</h2>
              <p>{t.webhooksText}</p>
              <h3 className="font-semibold">{t.verifyTitle}</h3>
              <Code {...labels} language="Node.js">{SAMPLES.verify}</Code>
              <h3 className="font-semibold">{connections.title}: <code>request.created</code></h3>
              <p>{connections.hook.hint}. {connections.inPlans}</p>
              <Code {...labels} language="HTTP">{'Idempotency-Key: 00000000-0000-4000-8000-000000000001\n\n'+JSON.stringify(requestEvent({id:"00000000-0000-4000-8000-000000000001",created_at:"2026-12-30T00:00:00Z",page_name:"Example",code_name:"Example",slug:"EXAMPLE",name:"Example",contact:"visitor@example.com",contact_kind:"email",message:"Hello",preferred_date:null}),null,2)}</Code>
            </section>
            <section id="promise" className={section}>
              <h2 className={h2}>{t.promiseTitle}</h2>
              <p>{t.promiseText}</p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
