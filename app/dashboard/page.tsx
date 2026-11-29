import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import receiptMessages from "@/messages/receipts/en";
import { getCurrentUser } from "@/modules/auth/server";
import { creditBalance } from "@/modules/billing/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { listCodesForOwner, shortLinkPartsFor } from "@/modules/codes/server";
import { buttonPrimary, buttonSecondary, navLinkClass, SiteFooter, SiteHeader } from "../_components/site-chrome";
import { requestOrigin } from "../_lib/origin";
import { CodeCard } from "./code-card";

export const metadata: Metadata = {
  title: "My codes | Lifetime QR Code",
  robots: { index: false },
};

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href="/create" className={navLinkClass}>
          New permanent code
        </Link>
        <Link href="/dashboard/bulk" className={navLinkClass}>
          Make many
        </Link>
        <Link href="/dashboard/receipts" className={navLinkClass}>
          {receiptMessages.nav}
        </Link>
        <form action="/auth/sign-out" method="post">
          <button type="submit" className={`${navLinkClass} cursor-pointer`}>
            Sign out
          </button>
        </form>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 px-6 py-12">
        <h1 className="font-display text-4xl font-semibold">My codes</h1>
        <Suspense fallback={<p className="text-muted">Loading your codes…</p>}>
          <Codes />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Codes() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  await finishCodesPaidWithCredits(user.id);
  const [codes, origin, credits] = await Promise.all([
    listCodesForOwner(user.id),
    requestOrigin(),
    creditBalance(user.id),
  ]);
  const creditsNote =
    credits > 0 ? (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-evergreen bg-evergreen-soft px-5 py-4">
        <p className="text-evergreen-ink">
          You have <strong>{credits}</strong> code {credits === 1 ? "credit" : "credits"} from your pack.
        </p>
        <Link href="/dashboard/bulk" className={buttonSecondary}>
          Make codes
        </Link>
      </div>
    ) : null;
  const visible = codes.filter((c) => c.status !== "archived");
  const archived = codes.filter((c) => c.status === "archived");

  if (codes.length === 0) {
    return (
      <>
      {creditsNote}
      <div className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-8">
        <p className="text-muted">
          No permanent codes on <strong className="text-ink">{user.email}</strong> yet.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={credits > 0 ? "/dashboard/bulk" : "/create"} className={buttonPrimary}>
            Make a permanent code
          </Link>
          <Link href="/packs" className={buttonSecondary}>
            Packs of 10 and 50
          </Link>
        </div>
      </div>
      </>
    );
  }

  const toCard = (c: (typeof codes)[number]) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    destination: c.destination,
    status: c.status,
    ...shortLinkPartsFor(origin, c.slug),
    createdAt: c.createdAt,
  });

  return (
    <>
      {creditsNote}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">Signed in as {user.email}</p>
        <a href="/dashboard/export" className="font-medium text-ink-soft underline underline-offset-4" download>
          Download all as ZIP
        </a>
      </div>
      {visible.map((c) => (
        <CodeCard key={c.id} code={toCard(c)} />
      ))}
      {archived.length > 0 ? (
        <details className="flex flex-col gap-4">
          <summary className="cursor-pointer py-2 font-medium">Archived ({archived.length}), still working</summary>
          <div className="mt-4 flex flex-col gap-6">
            {archived.map((c) => (
              <CodeCard key={c.id} code={toCard(c)} />
            ))}
          </div>
        </details>
      ) : null}
    </>
  );
}
