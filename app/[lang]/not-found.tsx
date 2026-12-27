import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/site";
import chromeMessages from "@/messages/site-chrome";
import { narrowHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";
import seoMessages from "@/messages/seo";
import { buttonPrimary, LogoMark, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";

export default async function NotFound() {
  const [t, seo, chrome] = await Promise.all([getMessages(messages), getMessages(seoMessages), getMessages(chromeMessages)]);
  const to = await getHref();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Next discards route metadata for notFound() responses; React hoists these. */}
      <title>{seo["/[...missing]"].title}</title>
      <meta name="description" content={seo["/[...missing]"].description} />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[504px] flex-col items-center gap-5 px-5 pt-14 pb-[72px] text-center md:px-8 md:pt-[72px] md:pb-[110px]">
        <LogoMark className="size-[104px]" />
        <h1 data-testid="not-found-title" className={narrowHeading}>{t.notFound.title}</h1>
        <p className="text-lg text-ink-soft">{t.notFound.lead}</p>
        <Link href={to("/")} className={`${buttonPrimary} min-h-14 w-full`}>
          {t.notFound.home}
        </Link>
        <Link href={to("/help")} className="flex min-h-11 items-center gap-2 font-semibold text-evergreen-deep no-underline hover:underline">{chrome.footer.help}<Icon name="chevron-right" /></Link>
      </main>
      <SiteFooter />
    </div>
  );
}
