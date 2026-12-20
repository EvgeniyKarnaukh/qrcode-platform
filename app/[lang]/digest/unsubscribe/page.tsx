import type { Metadata } from "next";
import { Suspense } from "react";
import { format } from "@/modules/i18n";
import { getMessages } from "@/modules/i18n/server";
import messages, { type AnalyticsMessages } from "@/messages/analytics";
import { buttonPrimary, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { site } from "@/app/_lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return { title: format(t.unsubscribeMetaTitle, { brand: site.brandName }), robots: { index: false } };
}

/** Link from the weekly email. Opening it changes nothing; the button does (see app/api/digest/unsubscribe). */
export default async function UnsubscribePage({ searchParams }: PageProps<"/[lang]/digest/unsubscribe">) {
  const t = await getMessages(messages);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-6 px-6 py-14">
        <h1 className="font-display text-4xl font-semibold">{t.unsubscribeTitle}</h1>
        <div className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 sm:p-8">
          <Suspense fallback={<p>{t.unsubscribeConfirm}</p>}>
            <Body searchParams={searchParams} t={t} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Body({
  searchParams,
  t,
}: {
  searchParams: PageProps<"/[lang]/digest/unsubscribe">["searchParams"];
  t: AnalyticsMessages;
}) {
  const query = await searchParams;
  const u = typeof query.u === "string" ? query.u : "";
  const token = typeof query.t === "string" ? query.t : "";
  if (query.status === "done") return <p role="status">{t.unsubscribeDone}</p>;
  if (query.status === "invalid" || !u || !token) return <p role="alert">{t.unsubscribeInvalid}</p>;
  return (
    <form method="post" action="/api/digest/unsubscribe" className="flex flex-col items-start gap-4">
      <p>{t.unsubscribeConfirm}</p>
      <input type="hidden" name="u" value={u} />
      <input type="hidden" name="t" value={token} />
      <input type="hidden" name="from" value="page" />
      <button type="submit" className={buttonPrimary}>
        {t.unsubscribeButton}
      </button>
    </form>
  );
}
