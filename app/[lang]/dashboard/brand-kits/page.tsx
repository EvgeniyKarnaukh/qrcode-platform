import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { listBrandKits } from "@/modules/brand-kits/server";
import { format, formatNumber } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/brand-kits";
import styleMessages from "@/messages/code-style";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { accountHeading } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import { KitsBoard } from "./kit-forms";

export function generateMetadata() { return seoMetadata("/dashboard/brand-kits"); }

export default async function BrandKitsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const t = await getMessages(messages);
  return <div className="flex flex-col bg-white">
    <div className="flex min-h-dvh flex-col">
      <Suspense fallback={<><AccountHeader active="kits" loading /><div className="mx-auto w-full max-w-[824px] px-5 pt-5 sm:px-8 sm:pt-14"><h1 className={accountHeading}>{t.heading}</h1><p>{t.loading}</p></div></>}>
        <Kits searchParams={searchParams} />
      </Suspense>
      <Landscape />
    </div>
    <SiteFooter languages />
  </div>;
}

async function Kits({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const [user, to, locale, design, t, query] = await Promise.all([getCurrentUser(), getHref(), getLocale(), getMessages(styleMessages), getMessages(messages), searchParams]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/brand-kits"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await listBrandKits(account);
  const creating = result.ok && result.view.included && result.view.editable && result.view.kits.length < result.view.limit && query.new === "1";
  // Nothing can be created: show the list at its own address. Otherwise deleting a kit at the limit
  // would turn this page into the "New kit" screen.
  if (query.new !== undefined && result.ok && !creating) redirect(to("/dashboard/brand-kits"));
  return <>
    <AccountHeader active="kits" parent={creating ? "kits" : "codes"} />
    <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
      {!result.ok ? <><h1 className={accountHeading}>{t.heading}</h1><p role="alert" className="mt-6 text-alert">{t.errors[result.error]}</p></>
        : !result.view.included ? <><h1 className={accountHeading}>{t.heading}</h1><p data-testid="brand-kits-note" className="mt-6 text-muted">{t.upgrade} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p></>
        : <KitsBoard key={account.accountId} view={result.view} creating={creating} t={t} design={design}
            href={to("/dashboard/brand-kits")} usage={format(t.used, { used: formatNumber(locale, result.view.kits.length), limit: formatNumber(locale, result.view.limit) })} />}
    </main>
  </>;
}
