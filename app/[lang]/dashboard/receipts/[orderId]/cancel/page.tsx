import { seoMetadata } from "@/app/_lib/seo";
import { redirect } from "next/navigation";
import cancelCopy from "@/messages/cancel";
import receiptCopy from "@/messages/receipts";
import { getCurrentUser } from "@/modules/auth/server";
import { packCancellationFor } from "@/modules/billing/server";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { cancelContract } from "../../../plan/actions";
import { ConfirmCancellation } from "../../../plan/controls";
import { PlanFrame } from "../../../plan/frame";
import { MoneyBack } from "../../../plan/money-back";

export function generateMetadata() {
  return seoMetadata("/dashboard/receipts/[orderId]/cancel");
}

type Props = PageProps<"/[lang]/dashboard/receipts/[orderId]/cancel">;

export default async function CancelPackPage({ params }: Props) {
  const [t, receipts, to] = await Promise.all([getMessages(cancelCopy), getMessages(receiptCopy), getHref()]);
  return <PlanFrame back={{ text: receipts.listTitle, href: to("/dashboard/receipts") }} loading={t.loading}><CancelPack params={params} /></PlanFrame>;
}

async function CancelPack({ params }: { params: Props["params"] }) {
  const [{ orderId }, t, locale, to] = await Promise.all([params, getMessages(cancelCopy), getLocale(), getHref()]);
  const receipt = to(`/dashboard/receipts/${orderId}`);
  const user = await getCurrentUser();
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(receipt)}`);
  const { offer } = await packCancellationFor(orderId, user.id);
  if (!offer) redirect(receipt);
  return <>
    <MoneyBack quote={offer.quote} pack locale={locale} t={t.money} />
    <ConfirmCancellation t={t} confirm={t.confirm} email={user.email} expectedRefund={offer.quote.refund} keep={{ href: receipt, label: t.pack.keep }}
      action={cancelContract.bind(null, { what: "pack", orderId })} />
  </>;
}
