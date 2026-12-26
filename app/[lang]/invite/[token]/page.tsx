import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { format } from "@/modules/i18n";
import { getHref, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getInvite } from "@/modules/workspaces/server";
import messages, { type WorkspacesMessages } from "@/messages/workspaces";
import { Moment, MomentContent, MomentMark, MomentWaiting, momentPrimary } from "@/app/_components/account/moment";
import siteMessages from "@/messages/site";
import { AcceptButton } from "@/app/[lang]/invite/[token]/accept-button";
import { acceptInviteAction } from "./actions";

export function generateMetadata() {
  return seoMetadata("/invite/[token]");
}

export default async function InvitePage({ params, searchParams }: PageProps<"/[lang]/invite/[token]">) {
  const t = await getMessages(messages);
  return <Moment>
    <Suspense fallback={<MomentWaiting>…</MomentWaiting>}>
      <Invite params={params} searchParams={searchParams} t={t} />
    </Suspense>
  </Moment>;
}

async function Invite({
  params,
  searchParams,
  t,
}: Pick<PageProps<"/[lang]/invite/[token]">, "params" | "searchParams"> & { t: WorkspacesMessages }) {
  const [{ token, lang }, { error }, to] = await Promise.all([params, searchParams, getHref()]);
  const invite = await getInvite(token);
  if (invite.state === "invalid" || error === "invalid") {
    return <MomentContent testId="invite-invalid" picture={<MomentMark />} title={t.linkScreen.expired} lead={<p>{t.invite.invalid}</p>} />;
  }
  const user = await getCurrentUser();
  const copy = t.inviteScreen;
  const leadKey = invite.role === "admin" ? "leadAdmin" : invite.role === "editor" ? "leadEditor" : "leadViewer";
  const picture = <span aria-hidden="true" className="flex size-[104px] items-center justify-center rounded-full bg-[#ffe3db] font-display text-[44px] font-semibold">{invite.inviterEmail.slice(0, 1).toUpperCase()}</span>;
  if (user && user.email.toLowerCase() !== invite.email) {
    const site = await getMessages(siteMessages);
    return <MomentContent picture={picture} title={copy.title} lead={<p data-testid="invite-wrong-email">{format(t.invite.wrongEmail, { email: invite.email, current: user.email })}</p>}>
      <Link href={to("/dashboard")} className={momentPrimary}>{site.codeDone.openCodes}</Link>
    </MomentContent>;
  }
  return <MomentContent picture={picture} title={copy.title} lead={<p>{format(copy[leadKey], { inviter: invite.inviterEmail })}</p>}
    note={<p>{format(copy.joinAs, { email: invite.email })}</p>}>
    {!user ? <Link data-testid="invite-sign-in" className={momentPrimary}
      href={to(`/login?email=${encodeURIComponent(invite.email)}&next=${encodeURIComponent(`/invite/${token}`)}`)}>{copy.signIn}</Link>
      : <form action={acceptInviteAction.bind(null, token, lang)} className="flex w-full max-w-[400px] flex-col gap-4 sm:w-auto sm:min-w-[260px]">
        {error === "failed" && <p data-testid="invite-error" role="alert" className="text-alert">{t.errors.failed}</p>}
        {error === "seatsFull" && <p data-testid="invite-error" role="alert" className="text-alert">{t.invite.seatsFull}</p>}
        <AcceptButton testId="invite-accept">{copy.join}</AcceptButton>
      </form>}
  </MomentContent>;
}
