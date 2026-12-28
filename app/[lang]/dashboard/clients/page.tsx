import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { seoMetadata } from "@/app/_lib/seo";
import { SiteFooter } from "@/app/_components/site-chrome";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { accountHeading } from "@/app/_components/chrome-classes";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, listClients, hasPermission } from "@/modules/workspaces/server";
import { getLocale, getMessages, getHref } from "@/modules/i18n/server";
import teamCopy from "@/messages/dashboard-team";
import workspaceCopy from "@/messages/workspaces";
import chromeCopy from "@/messages/site-chrome";
import { ClientsBoard } from "./client-controls";

export function generateMetadata() { return seoMetadata("/dashboard/clients"); }

export default async function ClientsPage() {
  const t = await getMessages(teamCopy);
  return <div className="flex flex-col bg-white">
    <div className="flex min-h-dvh flex-col">
      <AccountHeader active="clients" />
      <main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
        <Suspense fallback={<><h1 className={accountHeading}>{t.clients}</h1><p className="text-muted">{t.loading}</p></>}><ClientsContent /></Suspense>
      </main>
      <Landscape />
    </div>
    <SiteFooter languages />
  </div>;
}

async function ClientsContent() {
  const [user, t, w, locale, to, chrome] = await Promise.all([getCurrentUser(), getMessages(teamCopy), getMessages(workspaceCopy), getLocale(), getHref(), getMessages(chromeCopy)]);
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard/clients"))}`);
  const account = await getAccountContext(user.id, user.email);
  const result = await listClients(account, { includeArchived: true });
  if (!result.ok) return <><h1 className={accountHeading}>{t.clients}</h1><p role="alert" className="text-alert">{w.errors[result.error]}</p></>;
  if (!result.included) return <><h1 className={accountHeading}>{t.clients}</h1><p data-testid="clients-plan-note" className="mt-6 text-muted">{t.clientNote} <Link href={to("/pricing")} className="underline">{t.plans}</Link></p></>;
  return <ClientsBoard clients={result.clients} limit={result.limit} manage={hasPermission(account, "clients.manage")} locale={locale}
    t={t} closeText={chrome.close} failedText={w.errors.failed} />;
}
