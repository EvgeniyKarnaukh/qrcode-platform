import { seoMetadata } from "@/app/_lib/seo";
import { Suspense } from "react";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages, { type ReportMessages } from "@/messages/report";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { ReportForm } from "./report-form";

export function generateMetadata() {
  return seoMetadata("/report");
}

export default async function ReportPage({ searchParams }: PageProps<"/[lang]/report">) {
  const t = await getMessages(messages);
  const to = await getHref();
  const reportHref = to("/report");
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[520px] px-4 py-9 sm:px-6 sm:py-14 [overflow-wrap:anywhere]">
        <Suspense fallback={<ReportForm t={t} againHref={reportHref} />}>
          <WithCode searchParams={searchParams} t={t} againHref={reportHref} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function WithCode({
  searchParams,
  t,
  againHref,
}: {
  searchParams: PageProps<"/[lang]/report">["searchParams"];
  t: ReportMessages;
  againHref: string;
}) {
  const { code } = await searchParams;
  return (
    <ReportForm t={t} againHref={againHref} initialCode={typeof code === "string" ? code.slice(0, 120) : undefined} />
  );
}
