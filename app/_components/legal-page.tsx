import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import siteMessages from "@/messages/site";
import type { ReactNode } from "react";
import { site } from "../_lib/site";
import { SupportEmail } from "./support-email";
import { navLinkClass, SiteFooter, SiteHeader } from "./site-chrome";

/** Shared frame for Terms, Refund policy and Privacy: readable column, last-updated date. */
export async function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  const [to, copy] = await Promise.all([getHref(), getMessages(siteMessages)]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader legal>
        <Link href={to("/")} className={navLinkClass}>
          {copy.create.free}
        </Link>
        <Link href={to("/dashboard")} prefetch={false} className={navLinkClass}>
          {copy.create.codes}
        </Link>
      </SiteHeader>
      <main className="mx-auto w-full max-w-[760px] px-4 sm:px-6 py-9 sm:py-14">
        <h1 className="font-display text-[34px] leading-tight font-semibold sm:text-[42px]">{title}</h1>
        <p className="mt-3 text-sm text-muted">Last updated {updated}</p>
        <div className="mt-8 flex flex-col gap-4 text-[17px] leading-relaxed text-ink-soft [&_a]:text-evergreen-deep [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mt-1.5 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-6">
          {children}
          <h2 id="contact">Contact</h2>
          <p>
            {site.legal.name}, {site.legal.registeredOffice}. Press the button to see our support email address. It is
            hidden from automated programs to keep spam out; you do not need an account or JavaScript.
          </p>
          <SupportEmail testId="legal-email" />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

/** "29 November 2026" from an ISO date, fixed to en-IE so server and client agree. */
export function formatLegalDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
