import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { format } from "@/modules/i18n";
import { getHref, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getTransferOffer } from "@/modules/workspaces/server";
import messages, { type WorkspacesMessages } from "@/messages/workspaces";
import { Moment, MomentContent, MomentMark, MomentWaiting, momentPrimary } from "@/app/_components/account/moment";
import siteMessages from "@/messages/site";
import { loadDesign } from "@/modules/files/server";
import { createMatrix, parseQrStyle, styleEcc } from "@/modules/qr-render";
import { StyledPicture } from "@/app/_components/style/styled-code";
import { AcceptButton } from "@/app/[lang]/invite/[token]/accept-button";
import { acceptTransferAction } from "./actions";

export function generateMetadata() {
  return seoMetadata("/transfer/[token]");
}

export default async function TransferPage({ params, searchParams }: PageProps<"/[lang]/transfer/[token]">) {
  const t = await getMessages(messages);
  return <Moment>
    <Suspense fallback={<MomentWaiting>…</MomentWaiting>}>
      <Offer params={params} searchParams={searchParams} t={t} />
    </Suspense>
  </Moment>;
}

async function Offer({
  params,
  searchParams,
  t,
}: Pick<PageProps<"/[lang]/transfer/[token]">, "params" | "searchParams"> & { t: WorkspacesMessages }) {
  const [{ token, lang }, { error }, to] = await Promise.all([params, searchParams, getHref()]);
  const offer = await getTransferOffer(token);
  if (offer.state === "invalid" || error === "invalid") {
    return <MomentContent testId="transfer-invalid" picture={<MomentMark />} title={t.linkScreen.expired} lead={<p>{t.transfer.invalid}</p>} />;
  }
  const [user, site, storedDesign] = await Promise.all([getCurrentUser(), getMessages(siteMessages), loadDesign(offer.style)]);
  const style = parseQrStyle(storedDesign);
  const picture = <div className="w-[190px] max-w-full" data-testid="transfer-qr"><StyledPicture matrix={createMatrix(offer.qrText, styleEcc(style, "Q"))} style={style} label={format(site.dashboardUi.codeAlt, { link: offer.shortLink })} /></div>;
  const copy = t.transferScreen;
  if (user && user.email.toLowerCase() !== offer.toEmail) {
    return <MomentContent picture={picture} title={copy.title} lead={<p data-testid="transfer-wrong-email">{format(t.transfer.wrongEmail, { email: offer.toEmail, current: user.email })}</p>}>
      <Link href={to("/dashboard")} className={momentPrimary}>{site.codeDone.openCodes}</Link>
    </MomentContent>;
  }
  return <MomentContent picture={picture} title={copy.title}
    lead={<p>{format(copy.lead, { sender: offer.senderEmail, name: offer.name ?? offer.shortLink })}</p>}
    note={<p>{t.transfer.note}</p>}>
    {!user ? <Link data-testid="transfer-sign-in" className={momentPrimary}
      href={to(`/login?email=${encodeURIComponent(offer.toEmail)}&next=${encodeURIComponent(`/transfer/${token}`)}`)}>{copy.signIn}</Link>
      : <form action={acceptTransferAction.bind(null, token, lang)} className="flex w-full max-w-[400px] flex-col gap-4 sm:w-auto sm:min-w-[260px]">
        {error === "failed" && <p data-testid="transfer-error" role="alert" className="text-alert">{t.errors.failed}</p>}
        <AcceptButton testId="transfer-accept">{t.transfer.accept}</AcceptButton>
      </form>}
  </MomentContent>;
}
