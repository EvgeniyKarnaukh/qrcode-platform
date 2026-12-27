import { seoMetadata } from "@/app/_lib/seo";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/report";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { ReportForm } from "./report-form";

export function generateMetadata() {
  return seoMetadata("/report");
}

export default async function ReportPage() {
  const [t, to] = await Promise.all([getMessages(messages), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[584px] px-5 pt-8 pb-12 md:px-8 md:pt-[72px] md:pb-[88px] [overflow-wrap:anywhere]">
        {/* Not inside Suspense: without JavaScript a streamed part stays hidden, and so would the answer to the report. */}
        <ReportForm t={t} againHref={to("/report")} />
      </main>
      <SiteFooter />
    </div>
  );
}
