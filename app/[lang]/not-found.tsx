import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/site";
import seoMessages from "@/messages/seo";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";

export default async function NotFound() {
  const [t, seo] = await Promise.all([getMessages(messages), getMessages(seoMessages)]);
  const to = await getHref();
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      {/* Next discards route metadata for notFound() responses; React hoists these. */}
      <title>{seo["/[...missing]"].title}</title>
      <meta name="description" content={seo["/[...missing]"].description} />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-5 px-4 sm:px-6 py-20">
        <h1 className="font-display text-4xl font-semibold">{t.notFound.title}</h1>
        <p className="text-lg text-ink-soft">{t.notFound.lead}</p>
        <Link href={to("/")} className={`${buttonPrimary} self-start`}>
          {t.notFound.home}
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
