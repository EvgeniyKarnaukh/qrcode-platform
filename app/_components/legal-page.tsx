import { Children, isValidElement, type ReactNode } from "react";
import { getMessages } from "@/modules/i18n/server";
import support from "@/messages/support";
import messages from "@/messages/support-email";
import { pageHeading } from "./chrome-classes";
import { Icon } from "./icon";
import { site } from "../_lib/site";
import { SupportEmail } from "./support-email";
import { SiteFooter, SiteHeader } from "./site-chrome";

/** Shared frame for Terms, Refund policy and Privacy: readable column, last-updated date. */
export async function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  const [t, labels] = await Promise.all([getMessages(messages), getMessages(support)]);
  const contactHeading = <h2 data-testid="legal-heading" id="contact">Contact</h2>;
  const headings = [...Children.toArray(children), contactHeading].filter(
    (child): child is React.ReactElement<{ id: string; children: ReactNode }> =>
      isValidElement<{ id: string; children: ReactNode }>(child) && child.type === "h2" && Boolean(child.props.id),
  );
  const contents = headings.length >= 4 ? (
    <ul className="space-y-1">
      {headings.map(heading => <li key={heading.props.id}>
        <a data-testid="legal-contents-link" href={`#${heading.props.id}`} className="flex min-h-11 items-center text-[15px] leading-snug text-ink-soft no-underline hover:text-evergreen hover:underline">{heading.props.children}</a>
      </li>)}
    </ul>
  ) : null;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader legal />
      <main className={`mx-auto w-full px-5 pt-8 pb-12 md:px-8 md:pt-[72px] md:pb-[88px] [overflow-wrap:anywhere] ${contents ? "max-w-[1200px] lg:px-[60px]" : "max-w-[824px]"}`}>
        <h1 className={pageHeading}>{title}</h1>
        <p className="mt-3 text-sm text-muted">Last updated {updated}</p>
        <div className={`mt-8 grid min-w-0 gap-8 ${contents ? "lg:grid-cols-[260px_minmax(0,1fr)]" : ""}`}>
          {contents && <>
            <details data-testid="legal-contents-mobile" className="public-details border-y border-line lg:hidden">
              <summary data-testid="legal-contents-summary" className="flex min-h-14 cursor-pointer items-center justify-between gap-3 font-medium">
                <span className="flex-1">{t.contents}</span><span className="text-[15px] font-normal text-muted">{headings.length}</span><Icon name="chevron-down" className="details-chevron text-muted" />
              </summary>
              <nav data-testid="legal-contents" aria-label={t.contents} className="pb-4">{contents}</nav>
            </details>
            <nav data-testid="legal-contents-desktop" aria-label={t.contents} className="hidden max-h-[calc(100vh-3rem)] self-start overflow-y-auto lg:sticky lg:top-5 lg:block">
              <p className="mb-2 font-semibold">{t.contents}</p>{contents}
            </nav>
          </>}
          <div data-testid="legal-body" className="flex min-w-0 flex-col gap-4 text-[17px] leading-[1.65] text-ink [&_a]:text-evergreen-deep [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-6 [&_h2]:scroll-mt-5 [&_h2]:font-display [&_h2]:text-[26px] [&_h2]:font-semibold [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-6">
            {children}
            {contactHeading}
            <p>
              {site.legal.name}, {site.legal.registeredOffice}. Press the button to see our support email address. It is
              hidden from automated programs to keep spam out; you do not need an account or JavaScript.
            </p>
            <SupportEmail testId="legal-email" label={labels.write.button} />
          </div>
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
