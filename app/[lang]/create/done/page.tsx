import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";
import { getHref } from "@/modules/i18n/server";
import { fulfillCheckoutSession, sendPurchaseConfirmation } from "@/modules/billing/server";
import { shortLinkPartsFor } from "@/modules/codes/server";
import { conversionValue } from "@/modules/consent";
import { PurchaseConversion } from "@/app/_components/consent/conversion";
import { parseQrStyle } from "@/modules/qr-render";
import { CodePicture } from "@/app/_components/code-picture";
import { buttonPrimary, buttonSecondary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { requestOrigin } from "@/app/_lib/origin";

export const metadata: Metadata = {
  title: "Your permanent QR code | Lifetime QR Code",
  robots: { index: false },
};

export default function DonePage({ searchParams }: PageProps<"/[lang]/create/done">) {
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

async function Result({ searchParams }: { searchParams: PageProps<"/[lang]/create/done">["searchParams"] }) {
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
          Your bank is still confirming the payment. This page updates when you reload it, and the code will appear in
          your dashboard as soon as the payment clears.
        </p>
        <Link href={`/create/done?session_id=${encodeURIComponent(sessionId)}`} className={buttonSecondary}>
          Check again
        </Link>
      </div>
    );
  }

  // A pack has its own result page; packs never send buyers here, but an old link might.
  if (result.state === "paid-pack") redirect(`${(await getHref())("/packs/done")}?session_id=${encodeURIComponent(sessionId)}`);

  if (result.state === "not-found") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-semibold">We could not find this payment</h1>
        <p className="text-muted">If you paid, your code is safe. Sign in with the email you paid with to see it.</p>
        <Link href="/login" className={buttonPrimary}>
          Sign in
        </Link>
      </div>
    );
  }

  const { code, email } = result;
  const value = conversionValue(result.paid);
  const { link, qrText } = shortLinkPartsFor(await requestOrigin(), code.slug);
  return (
    <div className="flex flex-col gap-8" data-testid="code-ready" data-slug={code.slug}>
      {value !== null && <PurchaseConversion sessionId={sessionId} value={value} />}
      <div className="flex flex-col gap-3">
        <p className="w-fit rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">
          Paid. Thank you!
        </p>
        <h1 className="font-display text-4xl font-semibold">Your permanent QR code is ready</h1>
        {code.contentType === "url" ? (
          <p className="text-muted">
            It opens <span className="font-medium break-all text-ink">{code.destination}</span>. You can change that link
            any time, the printed code stays the same.
          </p>
        ) : (
          <p className="text-muted">
            It opens a simple page with your content. You can change the content any time in your dashboard, the
            printed code stays the same.
          </p>
        )}
      </div>
      <div className="grid grid-cols-1 gap-8 rounded-card border border-line bg-surface p-6 sm:grid-cols-[280px_1fr] sm:p-8">
        <CodePicture text={qrText} filename={`qr-${code.slug}`} style={parseQrStyle(code.style)} />
        <div className="flex flex-col gap-4">
          <div>
            <span className="text-sm text-muted">Short link inside the code</span>
            <p className="font-mono text-[17px] break-all" data-testid="short-link">
              {link}
            </p>
          </div>
          <p className="text-[15px] text-ink-soft">
            To edit the link or see this code later, sign in with <strong>{email}</strong>. We send a one-time link, no
            password needed.
          </p>
          <Link href={`/login?email=${encodeURIComponent(email)}`} className={buttonPrimary} data-testid="open-dashboard">
            Open my dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
