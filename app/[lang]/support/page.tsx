import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/support";
import codexMessages from "@/messages/codex";
import { SupportEmail } from "@/app/_components/support-email";
import { navLinkClass, SiteFooter, SiteHeader, textLinkClass } from "@/app/_components/site-chrome";

export function generateMetadata() {
  return seoMetadata("/support");
}

export default async function SupportPage() {
  const [t, codex, to] = await Promise.all([getMessages(messages), getMessages(codexMessages), getHref()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SeoJsonLd path="/support" />
      <SiteHeader>
        <Link href={to("/pricing")} className={navLinkClass}>
          {codex.page.navPricing}
        </Link>
        <Link href={to("/dashboard")} className={navLinkClass}>
          {codex.page.navMyCodes}
        </Link>
      </SiteHeader>

      <main className="mx-auto flex w-full max-w-[900px] flex-col gap-10 px-4 sm:px-6 py-9 sm:py-14">
        <header className="flex flex-col gap-4">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.title}</h1>
          <p className="max-w-[720px] text-lg text-ink-soft">{t.lead}</p>
        </header>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section aria-labelledby="write" className="flex flex-col gap-3 rounded-card border-2 border-evergreen bg-surface p-5 sm:p-7">
            <h2 id="write" className="text-xl font-semibold">
              {t.write.title}
            </h2>
            <p className="text-muted">{t.write.text}</p>
            <SupportEmail testId="write-email" label={t.write.button} subject={t.write.subject} primary />
          </section>
          <section aria-labelledby="report" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 sm:p-7">
            <h2 id="report" className="text-xl font-semibold">
              {t.report.title}
            </h2>
            <p className="text-muted">{t.report.text}</p>
            <SupportEmail testId="report-email" label={t.report.button} subject={t.report.subject} />
          </section>
        </div>

        <section aria-labelledby="self" className="flex flex-col gap-3">
          <h2 id="self" className="font-display text-2xl font-semibold">
            {t.self.title}
          </h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            <li>
              <Link href={to("/dashboard")} className={textLinkClass}>{t.self.edit}</Link>
            </li>
            <li>
              <Link href={to("/dashboard#your-data")} className={textLinkClass}>{t.self.export}</Link>
            </li>
            <li>
              <Link href={to("/codex")} className={textLinkClass}>{t.self.codex}</Link>
            </li>
          </ul>
        </section>

        <p className="text-sm text-muted">
          <Link href={to("/codex#humanSupport")} className="underline underline-offset-4">
            {t.codexNote}
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
