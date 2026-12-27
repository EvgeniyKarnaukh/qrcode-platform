import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import cancelCopy from "@/messages/cancel";
import { getHref, getMessages } from "@/modules/i18n/server";
import { Moment } from "@/app/_components/account/moment";
import { LogoMark } from "@/app/_components/site-chrome";
import { CancelForm } from "./cancel-form";

export function generateMetadata() {
  return seoMetadata("/cancel");
}

/** Cancelling without signing in: someone who paid as a guest must not need an account for it. */
export default async function CancelPage() {
  const [t, to] = await Promise.all([getMessages(cancelCopy), getHref()]);
  return <Moment>
    <SeoJsonLd path="/cancel" />
    <CancelForm t={{ public: t.public, form: t.form, confirm: t.confirm, sending: t.sending, sentTo: t.sentTo }} homeHref={to("/")}
      picture={<span aria-hidden="true" className="[&>svg]:size-24"><LogoMark /></span>} />
  </Moment>;
}
