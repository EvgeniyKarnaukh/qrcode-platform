import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { creditBalance, fulfillCheckoutSession, sendPurchaseConfirmation } from "@/modules/billing/server";
import { requestOrigin } from "../../_lib/origin";
import { buttonPrimary, buttonSecondary, SiteFooter, SiteHeader } from "../../_components/site-chrome";

export const metadata: Metadata = {
  title: "Your codes pack | Lifetime QR Code",
  robots: { index: false },
};

export default function PackDonePage({ searchParams }: PageProps<"/packs/done">) {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] px-6 py-14">
        <Suspense fallback={<p className="text-muted">Confirming your payment…</p>}>
          <Result searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Result({ searchParams }: { searchParams: PageProps<"/packs/done">["searchParams"] }) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : "";
  const result = sessionId ? await fulfillCheckoutSession(sessionId) : { state: "not-found" as const };
  if (result.state === "paid" || result.state === "paid-pack") {
    // Fallback for the webhook (previews have none): sends the confirmation once, after the page is out.
    const origin = await requestOrigin();
    after(() =>
      sendPurchaseConfirmation(sessionId, origin).catch((error) => console.error("[email] purchase email failed", error)),
    );
  }

  if (result.state === "processing") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-semibold">Payment is processing</h1>
        <p className="text-muted">
          Your bank is still confirming the payment. The credits appear on your account as soon as it clears.
        </p>
        <Link href={`/packs/done?session_id=${encodeURIComponent(sessionId)}`} className={buttonSecondary}>
          Check again
        </Link>
      </div>
    );
  }

  if (result.state !== "paid-pack") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-semibold">We could not find this payment</h1>
        <p className="text-muted">If you paid, your credits are safe. Sign in with the email you paid with to see them.</p>
        <Link href="/login?next=/dashboard/bulk" className={buttonPrimary}>
          Sign in
        </Link>
      </div>
    );
  }

  const user = await getCurrentUser();
  const signedInAsBuyer = user?.id === result.userId;
  const balance = signedInAsBuyer ? await creditBalance(result.userId) : null;
  return (
    <div className="flex flex-col gap-6">
      <p className="w-fit rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">
        Paid. Thank you!
      </p>
      <h1 className="font-display text-4xl font-semibold">{result.credits} code credits added</h1>
      <p className="text-ink-soft">
        Each credit makes one permanent QR code. Paste a list of links or upload a CSV file to make them all at once,
        or make them one by one when you need them. Credits do not expire.
        {balance !== null ? ` You now have ${balance} credits.` : null}
      </p>
      {signedInAsBuyer ? (
        <Link href="/dashboard/bulk" className={buttonPrimary}>
          Make my codes
        </Link>
      ) : (
        <>
          <p className="text-[15px] text-ink-soft">
            The credits are on <strong>{result.email}</strong>. Sign in with that email to use them. We send a one-time
            link, no password needed.
          </p>
          <Link
            href={`/login?email=${encodeURIComponent(result.email)}&next=/dashboard/bulk`}
            className={buttonPrimary}
          >
            Sign in and make my codes
          </Link>
        </>
      )}
    </div>
  );
}
