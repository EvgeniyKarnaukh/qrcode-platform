import { Icon } from "@/app/_components/icon";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { format } from "@/modules/i18n";
import { getHref, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getInvite } from "@/modules/workspaces/server";
import messages, { type WorkspacesMessages } from "@/messages/workspaces";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { acceptInviteAction } from "./actions";

export function generateMetadata() {
  return seoMetadata("/invite/[token]");
}

export default async function InvitePage({ params, searchParams }: PageProps<"/[lang]/invite/[token]">) {
  const t = await getMessages(messages);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-12">
        <h1 className="font-display text-4xl font-semibold">{t.invite.title}</h1>
        <div className="rounded-card border border-line bg-surface p-4 sm:p-8">
          <Suspense fallback={<p className="text-muted">…</p>}>
            <Invite params={params} searchParams={searchParams} t={t} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Invite({
  params,
  searchParams,
  t,
}: Pick<PageProps<"/[lang]/invite/[token]">, "params" | "searchParams"> & { t: WorkspacesMessages }) {
  const [{ token, lang }, { error }, to] = await Promise.all([params, searchParams, getHref()]);
  const invite = await getInvite(token);
  if (invite.state === "invalid" || error === "invalid") {
    return <p data-testid="invite-invalid">{t.invite.invalid}</p>;
  }
  const user = await getCurrentUser();
  const lead = format(t.invite.lead, { inviter: invite.inviterEmail, email: invite.email, role: t.roles[invite.role] });
  const button = `${buttonPrimary} gap-2`;
  if (!user) {
    const next = `/invite/${token}`;
    return (
      <div className="flex min-w-0 flex-col gap-3.5 break-words">
        <p>{lead}</p>
        <Link
          data-testid="invite-sign-in"
          className={button}
          href={to(`/login?email=${encodeURIComponent(invite.email)}&next=${encodeURIComponent(next)}`)}
        >
          <Icon name="chevron-right" />{format(t.invite.signIn, { email: invite.email })}
        </Link>
      </div>
    );
  }
  if (user.email.toLowerCase() !== invite.email) {
    return (
      <p data-testid="invite-wrong-email">{format(t.invite.wrongEmail, { email: invite.email, current: user.email })}</p>
    );
  }
  return (
    <form action={acceptInviteAction.bind(null, token, lang)} className="flex min-w-0 flex-col gap-3.5 break-words">
      <p>{lead}</p>
      {error === "failed" ? <p role="alert">{t.errors.failed}</p> : null}
      {error === "seatsFull" ? <p role="alert">{t.invite.seatsFull}</p> : null}
      <button data-testid="invite-accept" type="submit" className={button}>
        <Icon name="send" />{t.invite.accept}
      </button>
    </form>
  );
}
