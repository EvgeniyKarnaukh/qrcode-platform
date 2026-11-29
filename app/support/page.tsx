import type { Metadata } from "next";
import Link from "next/link";
import t from "@/messages/support/en";
import codex from "@/messages/codex/en";
import { buttonPrimary, buttonSecondary, navLinkClass, SiteFooter, SiteHeader } from "../_components/site-chrome";
import { format } from "../_lib/format-message";
import { site } from "../_lib/site";

export const metadata: Metadata = {
  title: t.meta.title,
  description: t.meta.description,
  alternates: { canonical: "/support" },
};

const mailto = (subject: string) => `mailto:${site.supportEmail}?subject=${encodeURIComponent(subject)}`;

export default function SupportPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader>
        <Link href="/pricing" className={navLinkClass}>
          {codex.page.navPricing}
        </Link>
        <Link href="/dashboard" className={navLinkClass}>
          {codex.page.navMyCodes}
        </Link>
      </SiteHeader>

      <main className="mx-auto flex w-full max-w-[900px] flex-col gap-10 px-6 py-14">
        <header className="flex flex-col gap-4">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.title}</h1>
          <p className="max-w-[720px] text-lg text-ink-soft">{t.lead}</p>
        </header>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section aria-labelledby="write" className="flex flex-col gap-3 rounded-card border-2 border-evergreen bg-surface p-7">
            <h2 id="write" className="text-xl font-semibold">
              {t.write.title}
            </h2>
            <p className="text-muted">{t.write.text}</p>
            <a href={mailto(t.write.subject)} className={`${buttonPrimary} mt-auto w-fit`}>
              {t.write.button}
            </a>
          </section>
          <section aria-labelledby="report" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-7">
            <h2 id="report" className="text-xl font-semibold">
              {t.report.title}
            </h2>
            <p className="text-muted">{t.report.text}</p>
            <a href={mailto(t.report.subject)} className={`${buttonSecondary} mt-auto w-fit`}>
              {t.report.button}
            </a>
          </section>
        </div>

        <p className="text-ink-soft">{format(t.addressLabel, { email: site.supportEmail })}</p>

        <section aria-labelledby="self" className="flex flex-col gap-3">
          <h2 id="self" className="font-display text-2xl font-semibold">
            {t.self.title}
          </h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            <li>
              <Link href="/dashboard">{t.self.edit}</Link>
            </li>
            <li>
              <Link href="/dashboard#your-data">{t.self.export}</Link>
            </li>
            <li>
              <Link href="/codex">{t.self.codex}</Link>
            </li>
          </ul>
        </section>

        <p className="text-sm text-muted">
          <Link href="/codex#human-support" className="text-muted">
            {t.codexNote}
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
