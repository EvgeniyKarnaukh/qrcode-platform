import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { format } from "@/modules/i18n";
import { getHref, getMessages } from "@/modules/i18n/server";
import { getCurrentUser } from "@/modules/auth/server";
import { getTransferOffer } from "@/modules/workspaces/server";
import messages, { type WorkspacesMessages } from "@/messages/workspaces";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { acceptTransferAction } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return { title: t.transfer.metaTitle, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function TransferPage({ params, searchParams }: PageProps<"/[lang]/transfer/[token]">) {
  const t = await getMessages(messages);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-6 px-6 py-14">
        <h1 className="font-display text-4xl font-semibold">{t.transfer.title}</h1>
        <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
          <Suspense fallback={<p className="text-muted">…</p>}>
            <Offer params={params} searchParams={searchParams} t={t} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Offer({
  params,
  searchParams,
  t,
}: Pick<PageProps<"/[lang]/transfer/[token]">, "params" | "searchParams"> & { t: WorkspacesMessages }) {
  const [{ token }, { error }, to] = await Promise.all([params, searchParams, getHref()]);
  const offer = await getTransferOffer(token);
  if (offer.state === "invalid" || error === "invalid") {
    return <p data-testid="transfer-invalid">{t.transfer.invalid}</p>;
  }
  const user = await getCurrentUser();
  const lead = format(t.transfer.lead, { sender: offer.senderEmail, shortLink: offer.shortLink, name: offer.name ?? t.transfer.unnamed });
  const button = "rounded-control bg-ink px-5 py-3 text-center font-semibold text-white hover:opacity-90";
  if (!user) {
    const next = `/transfer/${token}`;
    return (
      <div className="flex flex-col gap-5">
        <p>{lead}</p>
        <p className="text-sm text-muted">{t.transfer.note}</p>
        <Link
          data-testid="transfer-sign-in"
          className={button}
          href={to(`/login?email=${encodeURIComponent(offer.toEmail)}&next=${encodeURIComponent(next)}`)}
        >
          {format(t.transfer.signIn, { email: offer.toEmail })}
        </Link>
      </div>
    );
  }
  if (user.email.toLowerCase() !== offer.toEmail) {
    return (
      <p data-testid="transfer-wrong-email">{format(t.transfer.wrongEmail, { email: offer.toEmail, current: user.email })}</p>
    );
  }
  return (
    <form action={acceptTransferAction.bind(null, token)} className="flex flex-col gap-5">
      <p>{lead}</p>
      <p className="text-sm text-muted">{t.transfer.note}</p>
      {error === "failed" ? <p role="alert">{t.errors.failed}</p> : null}
      <button data-testid="transfer-accept" type="submit" className={button}>
        {t.transfer.accept}
      </button>
    </form>
  );
}
