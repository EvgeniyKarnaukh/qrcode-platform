import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { listBrandKits } from "@/modules/brand-kits/server";
import { format, formatNumber } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type BrandKitMessages } from "@/messages/brand-kits";
import styleMessages from "@/messages/code-style";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { seoMetadata } from "@/app/_lib/seo";
import { CreateKitForm, KitRow } from "./kit-forms";

export function generateMetadata() {
  return seoMetadata("/dashboard/brand-kits");
}

export default async function BrandKitsPage() {
  const [t, to] = await Promise.all([getMessages(messages), getHref()]);
  return <div className="flex min-h-screen flex-col bg-ground">
    <SiteHeader><Link href={to("/dashboard")} className={`${quietLinkClass} px-2`}><Icon name="chevron-right" className="rotate-180" />{t.back}</Link></SiteHeader>
    <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold">{t.heading}</h1>
      <Suspense fallback={<p className="text-muted">{t.loading}</p>}><Kits t={t} /></Suspense>
    </main>
    <SiteFooter />
  </div>;
}

async function Kits({ t }: { t: BrandKitMessages }) {
  const [user, to, locale, design] = await Promise.all([getCurrentUser(), getHref(), getLocale(), getMessages(styleMessages)]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/brand-kits"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await listBrandKits(account);
  if (!result.ok) return <p role="alert">{t.errors[result.error]}</p>;
  const { included, editable, limit, kits } = result.view;
  if (!included) return <p data-testid="brand-kits-note" className="text-muted">{t.upgrade} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p>;
  return <>
    <p className="text-muted">{t.intro}</p>
    <p data-testid="brand-kit-usage" className="font-medium">{format(t.used, { used: formatNumber(locale, kits.length), limit: formatNumber(locale, limit) })}</p>
    {kits.length === 0 ? <p className="text-muted">{t.empty}</p> : <ul className="flex min-w-0 flex-col divide-y divide-line rounded-card border border-line bg-surface">{kits.map(kit => <KitRow key={kit.id} kit={kit} t={t} editable={editable} />)}</ul>}
    {editable ? kits.length >= limit ? <p data-testid="brand-kit-limit" className="text-muted">{t.full}</p> :
      <CreateKitForm t={t} design={design} /> : <p className="text-muted">{t.readOnly}</p>}
  </>;
}
