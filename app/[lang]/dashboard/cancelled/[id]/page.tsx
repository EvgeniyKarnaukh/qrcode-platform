import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import cancelCopy from "@/messages/cancel";
import { getCurrentUser } from "@/modules/auth/server";
import { cancellationFor } from "@/modules/billing/server";
import { format, formatDate, formatParts } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { formatMoney } from "@/modules/notifications";
import { Moment, MomentContent, MomentMark, MomentWaiting, momentPrimary } from "@/app/_components/account/moment";
import { cancelledAt } from "@/app/_lib/cancelled-at";

export function generateMetadata() {
  return seoMetadata("/dashboard/cancelled/[id]");
}

type Props = PageProps<"/[lang]/dashboard/cancelled/[id]">;

export default async function CancelledPage({ params }: Props) {
  const t = await getMessages(cancelCopy);
  return <Moment><Suspense fallback={<MomentWaiting>{t.loading}</MomentWaiting>}><Cancelled params={params} /></Suspense></Moment>;
}

async function Cancelled({ params }: { params: Props["params"] }) {
  const [{ id }, t, locale, to] = await Promise.all([params, getMessages(cancelCopy), getLocale(), getHref()]);
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/cancelled/${id}`))}`);
  const made = await cancellationFor(id, user.id);
  const home = <Link href={to("/dashboard")} data-testid="cancelled-home" className={momentPrimary}>{t.done.myCodes}</Link>;
  if (!made) return <MomentContent picture={<MomentMark />} title={t.done.notFound}>{home}</MomentContent>;
  const text = made.quote
    ? format(t.done.money, { amount: formatMoney(made.quote.refund, made.quote.currency, locale === "en" ? "en-IE" : locale) })
    : made.endsAt && format(t.done.ends, { date: formatDate(locale, made.endsAt) });
  return <MomentContent testId="contract-cancelled" data={{ "data-kind": made.kind }} picture={<MomentMark />} title={made.quote ? t.done.title : t.done.endTitle} lead={<p>{cancelledAt(locale, made.submittedAt)}</p>}>
    <p className="max-w-[400px]">{text}</p>
    {made.emailSentAt && <p className="max-w-[400px]">{formatParts(t.sentTo, { email: <strong key="email">{made.email}</strong> })}</p>}
    {home}
  </MomentContent>;
}
