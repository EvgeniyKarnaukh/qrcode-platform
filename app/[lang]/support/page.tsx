import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/support";
import chrome from "@/messages/site-chrome";
import { SupportEmail } from "@/app/_components/support-email";
import { pageHeading } from "@/app/_components/chrome-classes";
import { Icon, type IconName } from "@/app/_components/icon";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";

export function generateMetadata() {
  return seoMetadata("/support");
}

export default async function SupportPage() {
  const [t, c, to] = await Promise.all([getMessages(messages), getMessages(chrome), getHref()]);
  const rows: { href: string; icon: IconName; title: string }[] = [
    { href: to("/dashboard"), icon: "edit", title: t.self.edit },
    { href: to("/dashboard#your-data"), icon: "download", title: t.self.export },
    { href: to("/help"), icon: "book", title: c.footer.help },
  ];
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/support" />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[744px] flex-col gap-7 px-5 pt-8 pb-12 md:px-8 md:pt-[72px] md:pb-[88px] [overflow-wrap:anywhere]">
        <header className="space-y-3">
          <h1 className={pageHeading}>{t.title}</h1>
          <p className="text-lg text-muted">{t.lead}</p>
        </header>
        <section id="write" className="flex flex-col gap-3 rounded-[20px] bg-evergreen-soft p-5 sm:p-7 max-sm:[&_button]:w-full">
          <h2 className="font-display text-[26px] font-semibold">{t.write.title}</h2>
          <p className="text-[17px] text-ink">{t.write.text}</p>
          <SupportEmail testId="write-email" label={t.write.button} subject={t.write.subject} primary />
        </section>
        <Link data-testid="support-report" href={to("/report")} className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-line px-4 py-3 text-ink no-underline hover:text-evergreen">
          <Icon name="flag" className="text-evergreen" />
          <span className="min-w-0 flex-1"><span className="block font-medium">{t.report.title}</span><span className="block text-[15px] text-muted">{t.report.text}</span></span>
          <Icon name="chevron-right" className="text-muted" />
        </Link>
        <section aria-labelledby="self">
          <h2 id="self" className="text-lg font-semibold">{t.self.title}</h2>
          <ul>{rows.map(row => <li key={row.href} className="border-b border-line">
            <Link href={row.href} className="flex min-h-14 items-center gap-3 py-2 text-[17px] text-ink no-underline hover:text-evergreen">
              <Icon name={row.icon} className="text-evergreen" /><span className="flex-1">{row.title}</span><Icon name="chevron-right" className="text-muted" />
            </Link>
          </li>)}</ul>
        </section>
        <div className="space-y-2 text-[15px] text-muted">
          <p>{t.draft}</p>
          <p><Link href={to("/codex#humanSupport")} className="underline underline-offset-4">{t.codexNote}</Link></p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
