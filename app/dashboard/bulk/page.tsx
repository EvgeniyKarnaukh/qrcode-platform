import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { creditBalance } from "@/modules/billing/server";
import { finishCodesPaidWithCredits } from "@/modules/bulk/server";
import { buttonPrimary, buttonSecondary, navLinkClass, SiteFooter, SiteHeader } from "../../_components/site-chrome";
import { BulkForm } from "./bulk-form";

export const metadata: Metadata = {
  title: "Make many codes | Lifetime QR Code",
  robots: { index: false },
};

export default function BulkPage({ searchParams }: PageProps<"/dashboard/bulk">) {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href="/dashboard" className={navLinkClass}>
          My codes
        </Link>
        <Link href="/packs" className={navLinkClass}>
          Buy a pack
        </Link>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-6 py-12">
        <h1 className="font-display text-4xl font-semibold">Make many codes</h1>
        <Suspense fallback={<p className="text-muted">Loading your credits…</p>}>
          <Content searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Content({ searchParams }: { searchParams: PageProps<"/dashboard/bulk">["searchParams"] }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/bulk");
  const { batch, made } = await searchParams;
  await finishCodesPaidWithCredits(user.id);
  const balance = await creditBalance(user.id);
  const batchId = typeof batch === "string" && UUID.test(batch) ? batch : null;
  const madeCount = Number(typeof made === "string" ? made : 0) || 0;

  return (
    <>
      {batchId ? (
        <section className="flex flex-col gap-4 rounded-card border-2 border-evergreen bg-surface p-6">
          <h2 className="text-xl font-semibold text-evergreen-deep">
            {madeCount > 0 ? `${madeCount} permanent ${madeCount === 1 ? "code is" : "codes are"} ready` : "Your codes are ready"}
          </h2>
          <p className="text-ink-soft">
            Download them as one ZIP: a print-ready SVG for each code and a spreadsheet saying which file opens which
            link. You can change any link later in My codes.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={`/dashboard/export?batch=${batchId}`} className={buttonPrimary} download>
              Download ZIP
            </a>
            <Link href="/dashboard" className={buttonSecondary}>
              Go to my codes
            </Link>
          </div>
        </section>
      ) : null}

      <p className={`rounded-control px-4 py-3 ${balance > 0 ? "bg-evergreen-soft text-evergreen-ink" : "bg-alert-soft text-ink"}`}>
        {balance > 0 ? (
          <>
            You have <strong>{balance}</strong> {balance === 1 ? "credit" : "credits"}: enough for {balance}{" "}
            {balance === 1 ? "code" : "codes"}.
          </>
        ) : (
          <>
            You have no credits left.{" "}
            <Link href="/packs" className="font-semibold underline underline-offset-4">
              Buy 10 or 50 codes
            </Link>{" "}
            to make codes in bulk.
          </>
        )}
      </p>

      <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
        <BulkForm balance={balance} />
      </div>
    </>
  );
}
