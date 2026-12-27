import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/site";
import chromeMessages from "@/messages/site-chrome";
import { Icon } from "@/app/_components/icon";
import seoMessages from "@/messages/seo";
import { buttonPrimary, LogoMark, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";

export default async function NotFound() {
  const [t, seo, chrome] = await Promise.all([getMessages(messages), getMessages(seoMessages), getMessages(chromeMessages)]);
  const to = await getHref();
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      {/* Next discards route metadata for notFound() responses; React hoists these. */}
      <title>{seo["/[...missing]"].title}</title>
      <meta name="description" content={seo["/[...missing]"].description} />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[440px] flex-col items-center gap-5 text-center px-4 sm:px-6 py-20">
        <LogoMark className="size-[104px]" />
        <h1 data-testid="not-found-title" className="font-display text-[38px] leading-tight font-semibold sm:text-[56px]">{t.notFound.title}</h1>
        <p className="text-lg text-ink-soft">{t.notFound.lead}</p>
        <Link href={to("/")} className={`${buttonPrimary}`}>
          {t.notFound.home}
        </Link>
        <Link href={to("/help")} className="flex min-h-11 items-center gap-2 text-evergreen underline underline-offset-4">{chrome.footer.help}<Icon name="chevron-right" /></Link>
      </main>
      <SiteFooter />
    </div>
  );
}
