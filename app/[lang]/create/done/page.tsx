import pageEditor from "@/messages/page-editor";
import {getPage} from "@/modules/pages/server";
import { FoundSection } from "@/app/_components/consent/found-section";
import pageMessages from "@/messages/page";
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
import { getCurrentUser } from "@/modules/auth/server";
import { Moment, MomentContent, MomentMark, MomentWaiting, momentPrimary, momentTextButton } from "@/app/_components/account/moment";
import { DonePicture, DoneDownload } from "./done-download";
import { requestOrigin } from "@/app/_lib/origin";
import { ClearDraft } from "../clear-draft";

export function generateMetadata() {
  return seoMetadata("/create/done");
}

export default async function DonePage({ searchParams }: PageProps<"/[lang]/create/done">) {
  const copy = await getMessages(siteMessages);
  return <Moment>
    <Suspense fallback={<MomentWaiting>{copy.doneUi.processing}</MomentWaiting>}>
      <Result searchParams={searchParams} />
    </Suspense>
  </Moment>;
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
    return <MomentContent testId="done-processing" picture={<MomentMark />} title={t.processing} lead={<p>{t.processingBody}</p>}>
      <Link href={`${to("/create/done")}?session_id=${encodeURIComponent(sessionId)}`} className={momentPrimary}>{t.again}</Link>
    </MomentContent>;
  }

  // A pack has its own result page; packs never send buyers here, but an old link might.
  if (result.state === "paid-pack") redirect(`${(await getHref())("/packs/done")}?session_id=${encodeURIComponent(sessionId)}`);

  if (result.state === "not-found" || result.state === "unavailable") {
    const gone = result.state === "unavailable";
    return <MomentContent testId={gone ? "done-unavailable" : "done-missing"} picture={<MomentMark />}
      title={gone ? t.gone : t.missing} lead={<p>{gone ? t.goneBody : t.missingBody}</p>}>
      <Link href={to("/login")} className={momentPrimary} data-testid="done-sign-in">{t.signIn}</Link>
    </MomentContent>;
  }

  const { email } = result;
  const code = { ...result.code, style: await loadDesign(result.code.style) };
  const value = conversionValue(result.paid);
  const { link, qrText } = shortLinkPartsFor(await requestOrigin(), code);
  const user = await getCurrentUser();
  const signedInAsBuyer = user?.email.toLowerCase() === email.toLowerCase();
  const style = parseQrStyle(code.style);
  const c = copy.codeDone;
  return <MomentContent testId="code-ready" data={{ "data-slug": code.slug }}
    picture={<DonePicture text={qrText} style={style} alt={format(copy.dashboardUi.codeAlt, { link })} />}
    title={c.ready}
    lead={<p>{code.contentType === "url" ? formatParts(c.opens, {
      destination: <span key="destination" className="font-medium text-ink">{code.destination?.replace(/^https:\/\//i, "")}</span>,
    }) : code.contentType === "page" ? <>{(await getMessages(pageMessages)).kind}: {(await getPage(code.id,code.name??"")).name}</> : t.opensContent}</p>}
    note={<>
      {!signedInAsBuyer && <p>{formatParts(c.findUnder, { email: <strong key="email" className="text-ink">{email}</strong> })}</p>}
      <p className="mt-2">{t.short}</p>
      <p className="font-mono text-ink" data-testid="short-link">{link}</p>
    </>}>
    <ClearDraft />
    {value !== null && <PurchaseConversion sessionId={sessionId} value={value} item="permanent_single" />}
    <DoneDownload text={qrText} filename={`qr-${code.slug}`} style={style} m={generator.download} copy={c} close={copy.dashboardUi.close} />
    {code.contentType==="page"&&<Link data-testid="fill-in-page" href={signedInAsBuyer?to(`/dashboard/codes/${code.id}/page`):`${to("/login")}?email=${encodeURIComponent(email)}&next=${encodeURIComponent(to(`/dashboard/codes/${code.id}/page`))}`} className={momentPrimary}>{(await getMessages(pageEditor)).fillIn}</Link>}
    <Link href={signedInAsBuyer ? to("/dashboard") : `${to("/login")}?email=${encodeURIComponent(email)}`} className={momentTextButton} data-testid="open-dashboard">{c.openCodes}</Link>
    {sessionId && <Suspense fallback={null}><FoundSection sessionId={sessionId} /></Suspense>}
  </MomentContent>;
}
