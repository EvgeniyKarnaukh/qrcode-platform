import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import siteCopy from "@/messages/site";
import { accountPrimary, accountHeading } from "@/app/_components/chrome-classes";

export default async function CodeNotFound() {
  const [t, to] = await Promise.all([getMessages(siteCopy), getHref()]);
  return <main data-testid="code-not-found" className="mx-auto flex w-full max-w-[900px] flex-col items-start gap-5 px-5 py-20">
    <h1 className={accountHeading}>{t.notFound.title}</h1>
    <p>{t.notFound.lead}</p>
    <Link href={to("/dashboard")} className={accountPrimary}>{t.dashboardUi.title}</Link>
  </main>;
}
