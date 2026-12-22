import supportMessages from "@/messages/support";
import messages from "@/messages/support-email";
import { getMessages } from "@/modules/i18n/server";
import { RevealEmail } from "./reveal";

/**
 * The only way a page shows the support address: a button that asks the server for it.
 * No CAPTCHA and no JavaScript needed, so every person can reach us: EU law wants the address
 * easily and directly accessible (Directive 2000/31/EC art. 5, S.I. 68/2003 reg. 7).
 */
export async function SupportEmail(props: { testId: string; label?: string; subject?: string; primary?: boolean }) {
  const [t, support] = await Promise.all([getMessages(messages), getMessages(supportMessages)]);
  return (
    <RevealEmail
      testId={props.testId}
      label={props.label ?? t.show}
      failed={t.failed}
      addressLabel={support.addressLabel}
      subject={props.subject}
      primary={props.primary ?? false}
    />
  );
}
