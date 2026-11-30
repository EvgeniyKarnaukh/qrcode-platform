import type { Metadata } from "next";
import { Suspense } from "react";
import { languageAlternates } from "@/modules/i18n";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages, { type ReportMessages } from "@/messages/report";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { ReportForm } from "./report-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: { canonical: "/report", languages: languageAlternates("/report") },
  };
}

export default async function ReportPage({ searchParams }: PageProps<"/[lang]/report">) {
  const t = await getMessages(messages);
  const to = await getHref();
  const reportHref = to("/report");
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-6 px-6 py-14">
        <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
        <p className="text-lg text-ink-soft">{t.lead}</p>
        <p className="rounded-control border border-line bg-surface px-4 py-3 text-[15px]">{t.safetyTip}</p>
        <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
          <Suspense fallback={<ReportForm t={t.form} againHref={reportHref} />}>
            <WithCode searchParams={searchParams} t={t} againHref={reportHref} />
          </Suspense>
        </div>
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
    <ReportForm t={t.form} againHref={againHref} initialCode={typeof code === "string" ? code.slice(0, 120) : undefined} />
  );
}
