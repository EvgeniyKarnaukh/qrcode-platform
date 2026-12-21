import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import siteMessages from "@/messages/site";
import receiptCatalog from "@/messages/receipts";
import { getScanTotals } from "@/modules/analytics/server";
import { getCurrentUser } from "@/modules/auth/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { format, formatParts, plural } from "@/modules/i18n";
import { getHref, getLocale } from "@/modules/i18n/server";
import analyticsMessages from "@/messages/analytics";
import { listCodesForOwner, shortLinkPartsFor } from "@/modules/codes/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { hostedContentFor } from "@/modules/codes";
import generatorMessages from "@/messages/generator";
import { inputFromHosted } from "@/app/_lib/hosted-input";
import { getMessages } from "@/modules/i18n/server";
import { parseQrStyle } from "@/modules/qr-render";
import codeStyle from "@/messages/code-style";
import { buttonPrimary, navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { requestOrigin } from "@/app/_lib/origin";
import { CodeCard } from "./code-card";
import { YourData } from "./your-data";
import { CreditsBar, MakeManyLink } from "./credits-bar";
import { currentSubscriptionFor } from "@/modules/billing/server";
import pricingMessages from "@/messages/pricing";
import { SubscriptionCard } from "./subscription-card";
import { manageSubscription } from "./billing-actions";

export const metadata: Metadata = {
  title: "My codes | Lifetime QR Code",
  robots: { index: false },
};

export default async function DashboardPage() {
  const [receiptMessages, copy, to] = await Promise.all([getMessages(receiptCatalog), getMessages(siteMessages), getHref()]);
  const t = copy.dashboardUi;
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href={to("/create")} className={navLinkClass}>
          {t.new}
        </Link>
        <MakeManyLink />
        <Link href={to("/dashboard/receipts")} className={navLinkClass}>
          {receiptMessages.nav}
        </Link>
        <form action="/auth/sign-out" method="post">
          <button type="submit" className={`${navLinkClass} cursor-pointer`}>
            {t.signOut}
          </button>
        </form>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 px-6 py-12">
        <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
        <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
          <Codes />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Codes() {
  const user = await getCurrentUser();
  if (!user) {
    const to = await getHref();
    redirect(`${to("/login")}?next=${encodeURIComponent(to("/dashboard"))}`);
  }
  // Team members work in the account they chose (ADR 0010); everyone else in their own.
  const account = await getAccountContext(user.id, user.email);
  // Finishes codes paid with a credit whose request was cut off midway.
  await finishCodesPaidWithCredits(account.accountId);
  const [codes, origin, styleMessages, scans, ta, locale, to, generator] = await Promise.all([
    listCodesForOwner(account.accountId),
    requestOrigin(),
    getMessages(codeStyle),
    getScanTotals(account.accountId, 30),
    getMessages(analyticsMessages),
    getLocale(),
    getHref(),
    getMessages(generatorMessages),
  ]);
  const copy = (await getMessages(siteMessages)).dashboardUi;
  const visible = codes.filter((c) => c.status !== "archived");
  const archived = codes.filter((c) => c.status === "archived");

  if (codes.length === 0) {
    return (
      <>
      <Suspense><SubscriptionBlock userId={user.id} /></Suspense>
      <CreditsBar userId={user.id} hasCodes={false} />
      <div className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-8">
        <p className="text-muted">
          {formatParts(copy.empty, { email: <strong key="email" className="text-ink">{user.email}</strong> })}
        </p>
        <Link href={to("/create")} className={buttonPrimary}>
          {copy.make}
        </Link>
      </div>
      </>
    );
  }

  const toCard = (c: (typeof codes)[number]) => {
    const hosted = c.contentType === "url" ? null : hostedContentFor(c.contentType, c.destination);
    return {
    id: c.id,
    content: hosted ? inputFromHosted(hosted) : undefined,
    slug: c.slug,
    name: c.name,
    destination: c.destination,
    status: c.status,
    ...shortLinkPartsFor(origin, c.slug),
    style: parseQrStyle(c.style),
    createdAt: c.createdAt,
    scans: {
      label: c.analyticsEnabled ? plural(locale, scans.get(c.id) ?? 0, ta.cardScans) : ta.cardCountingOff,
      href: to(`/dashboard/scans/${c.id}`),
      linkText: ta.cardStats,
    },
  };
  };

  return (
    <>
      <Suspense><SubscriptionBlock userId={user.id} /></Suspense>
      <CreditsBar userId={user.id} hasCodes />
      <p className="text-muted">{format(copy.signedIn, { email: user.email })}</p>
      {visible.map((c) => (
        <CodeCard key={c.id} code={toCard(c)} styleMessages={styleMessages} copy={copy} generator={generator} />
      ))}
      {archived.length > 0 ? (
        <details className="flex flex-col gap-4">
          <summary className="cursor-pointer py-2 font-medium">{format(copy.archived, { count: archived.length })}</summary>
          <div className="mt-4 flex flex-col gap-6">
            {archived.map((c) => (
              <CodeCard key={c.id} code={toCard(c)} styleMessages={styleMessages} copy={copy} generator={generator} />
            ))}
          </div>
        </details>
      ) : null}
      <YourData />
    </>
  );
}

/** Billing is personal to the signed-in user, never the selected workspace.
 *  A failure to load billing details does not prevent access to existing codes. */
async function SubscriptionBlock({ userId }: { userId: string }) {
  const [sub, t, locale, to] = await Promise.all([
    currentSubscriptionFor(userId).catch((error) => {
      console.error("[dashboard] subscription details failed", error);
      return null;
    }),
    getMessages(pricingMessages), getLocale(), getHref(),
  ]);
  if (!sub) return null;
  const { plan, period, status, currentPeriodEnd, cancelAtPeriodEnd } = sub;
  return <SubscriptionCard sub={{ plan, period, status, currentPeriodEnd, cancelAtPeriodEnd }} name={t.subs[plan].name} t={t.subscription} locale={locale}
    action={manageSubscription.bind(null, to("/dashboard"))} />;
}
