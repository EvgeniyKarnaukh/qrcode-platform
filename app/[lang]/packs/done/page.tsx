import { FoundSection } from "@/app/_components/consent/found-section";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { after } from "next/server";
import { Suspense } from "react";
import { conversionValue } from "@/modules/consent";
import { PurchaseConversion } from "@/app/_components/consent/conversion";
import { getCurrentUser } from "@/modules/auth/server";
import { checkoutResult, creditBalance, sendPurchaseConfirmation } from "@/modules/billing/server";
import { formatParts, plural, type Locale } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import messages, { type PacksMessages } from "@/messages/packs";
import { Moment, MomentContent, MomentMark, MomentWaiting, momentPrimary, momentTextButton } from "@/app/_components/account/moment";
import { HappyTurtle } from "@/app/_components/turtle";
import { requestOrigin } from "@/app/_lib/origin";

export function generateMetadata() {
  return seoMetadata("/packs/done");
}

export default async function PackDonePage({ searchParams }: PageProps<"/[lang]/packs/done">) {
  const [t, locale, to] = await Promise.all([getMessages(messages), getLocale(), getHref()]);
  return <Moment>
    <Suspense fallback={<MomentWaiting>{t.done.confirming}</MomentWaiting>}>
      <Result searchParams={searchParams} t={t.done} copy={t.packDone} locale={locale} to={to} />
    </Suspense>
  </Moment>;
}

async function Result({
  searchParams,
  t,
  copy,
  locale,
  to,
}: {
  searchParams: PageProps<"/[lang]/packs/done">["searchParams"];
  t: PacksMessages["done"];
  copy: PacksMessages["packDone"];
  locale: Locale;
  to: (path: string) => string;
}) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : "";
  const result = sessionId ? await checkoutResult(sessionId) : { state: "not-found" as const };
  if (result.state === "paid" || result.state === "paid-pack") {
    // Fallback for the webhook (previews have none): sends the confirmation once, after the page is out.
    const origin = await requestOrigin();
    after(() =>
      sendPurchaseConfirmation(sessionId, origin).catch((error) => console.error("[email] purchase email failed", error)),
    );
  }

  if (result.state === "processing") {
    return <MomentContent picture={<MomentMark />} title={t.processingTitle} lead={<p>{t.processingBody}</p>} testId="pack-processing">
      <Link href={`${to("/packs/done")}?session_id=${encodeURIComponent(sessionId)}`} className={momentPrimary}>{t.checkAgain}</Link>
    </MomentContent>;
  }

  if (result.state !== "paid-pack") {
    return <MomentContent picture={<MomentMark />} title={t.notFoundTitle} lead={<p>{t.notFoundBody}</p>} testId="pack-missing">
      <Link href={`${to("/login")}?next=${encodeURIComponent(to("/dashboard/bulk"))}`} className={momentPrimary}>{t.signIn}</Link>
    </MomentContent>;
  }

  const value = conversionValue(result.paid);
  const user = await getCurrentUser();
  const signedInAsBuyer = user?.id === result.userId;
  const balance = signedInAsBuyer ? await creditBalance(result.userId) : null;
  return <MomentContent picture={<HappyTurtle />} title={plural(locale, result.credits, copy.title)}
    testId="pack-ready" data={{ "data-credits": result.credits }}
    lead={<><p>{copy.text}</p>{balance !== null && balance > result.credits && <p>{plural(locale, balance, t.balance)}</p>}</>}
    note={!signedInAsBuyer && <p>{formatParts(t.otherEmail, { email: <strong key="email" className="text-ink">{result.email}</strong> })}</p>}>
    {value !== null && <PurchaseConversion sessionId={sessionId} value={value} item={result.credits === 10 ? "pack_10" : "pack_50"} />}
    {signedInAsBuyer ? <>
      <Link href={to("/dashboard/bulk")} className={momentPrimary} data-testid="pack-make">{t.makeCodes}</Link>
      <Link href={to("/create")} className={momentTextButton} data-testid="pack-one">{copy.oneByOne}</Link>
    </> : <Link data-testid="pack-make" href={`${to("/login")}?email=${encodeURIComponent(result.email)}&next=${encodeURIComponent(to("/dashboard/bulk"))}`} className={momentPrimary}>{t.signInAndMake}</Link>}
    {sessionId && <Suspense fallback={null}><FoundSection sessionId={sessionId} /></Suspense>}
  </MomentContent>;
}
