import { quietLinkClass } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";
import { format, formatParts } from "@/modules/i18n";
import siteMessages from "@/messages/site";
import generatorMessages from "@/messages/generator";
import { getHref, getMessages } from "@/modules/i18n/server";
import { checkoutResult, sendPurchaseConfirmation } from "@/modules/billing/server";
import { shortLinkPartsFor } from "@/modules/codes/server";
import { conversionValue } from "@/modules/consent";
import { PurchaseConversion } from "@/app/_components/consent/conversion";
import { loadDesign } from "@/modules/files/server";
import { parseQrStyle } from "@/modules/qr-render";
import { CodePicture } from "@/app/_components/code-picture";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { requestOrigin } from "@/app/_lib/origin";
import { ClearDraft } from "../clear-draft";

export function generateMetadata() {
  return seoMetadata("/create/done");
}

export default async function DonePage({ searchParams }: PageProps<"/[lang]/create/done">) {
  const copy = await getMessages(siteMessages);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] px-4 sm:px-6 py-9 sm:py-14">
        <Suspense fallback={<p className="text-muted">{copy.doneUi.processing}</p>}>
          <Result searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Result({ searchParams }: { searchParams: PageProps<"/[lang]/create/done">["searchParams"] }) {
  const [copy, generator, to] = await Promise.all([getMessages(siteMessages), getMessages(generatorMessages), getHref()]);
  const t = copy.doneUi;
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
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-semibold">{t.processing}</h1>
        <p className="text-muted">
          {t.processingBody}
        </p>
        <Link href={`${to("/create/done")}?session_id=${encodeURIComponent(sessionId)}`} className={`${buttonPrimary} gap-2`}>
          <Icon name="search" />{t.again}
        </Link>
      </div>
    );
  }

  // A pack has its own result page; packs never send buyers here, but an old link might.
  if (result.state === "paid-pack") redirect(`${(await getHref())("/packs/done")}?session_id=${encodeURIComponent(sessionId)}`);

  if (result.state === "not-found" || result.state === "unavailable") {
    const gone = result.state === "unavailable";
    return (
      <div className="flex flex-col gap-4" data-testid={gone ? "done-unavailable" : "done-missing"}>
        <h1 className="font-display text-4xl font-semibold">{gone ? t.gone : t.missing}</h1>
        <p className="text-muted">{gone ? t.goneBody : t.missingBody}</p>
        <Link href={to("/login")} className={`${buttonPrimary} gap-2`} data-testid="done-sign-in">
          <Icon name="chevron-right" />{t.signIn}
        </Link>
      </div>
    );
  }

  const { email } = result;
  const code = { ...result.code, style: await loadDesign(result.code.style) };
  const value = conversionValue(result.paid);
  const { link, qrText } = shortLinkPartsFor(await requestOrigin(), code);
  return (
    <div className="flex flex-col gap-8" data-testid="code-ready" data-slug={code.slug}>
      <ClearDraft />
      {value !== null && <PurchaseConversion sessionId={sessionId} value={value} />}
      <div className="flex flex-col gap-3">
        <p className="w-fit rounded-full bg-evergreen-soft px-3 py-1 text-sm font-semibold text-evergreen-deep">
          {t.paid}
        </p>
        <h1 className="font-display text-4xl font-semibold">{t.ready}</h1>
        {code.contentType === "url" ? (
          <p className="text-muted">
            {formatParts(t.opens, { destination: <span key="destination" className="font-medium break-all text-ink">{code.destination}</span> })}
          </p>
        ) : (
          <p className="text-muted">
            {t.opensContent}
          </p>
        )}
      </div>
      <div className="grid grid-cols-1 gap-8 rounded-card border border-line bg-surface p-4 sm:grid-cols-[280px_1fr] sm:p-8">
        <CodePicture text={qrText} filename={`qr-${code.slug}`} style={parseQrStyle(code.style)}
          alt={format(copy.dashboardUi.codeAlt, { link })} m={generator.download} celebrate compactActions />
        <div className="flex flex-col gap-4">
          <div>
            <span className="text-sm text-muted">{t.short}</span>
            <p className="font-mono text-[17px] break-all" data-testid="short-link">
              {link}
            </p>
          </div>
          <p className="text-[15px] text-ink-soft">
            {formatParts(code.contentType === "url" ? t.edit : t.editContent, { email: <strong key="email">{email}</strong> })}
          </p>
          <Link href={`${to("/login")}?email=${encodeURIComponent(email)}`} className={quietLinkClass} data-testid="open-dashboard">
            {t.dashboard}<Icon name="chevron-right" />
          </Link>
        </div>
      </div>
    </div>
  );
}
