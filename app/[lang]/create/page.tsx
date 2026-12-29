import pageEditor from "@/messages/page-editor";
import pageMessages from "@/messages/page";
import {site} from "@/app/_lib/site";
import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { isPackSku, SKUS } from "@/modules/billing";
import { creditBalance } from "@/modules/billing/server";
import { shortLinkQrText, shortLinkUrl } from "@/modules/codes";
import { format, formatPrice } from "@/modules/i18n";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import siteMessages from "@/messages/site";
import packsMessages from "@/messages/packs";
import codeStyle from "@/messages/code-style";
import generatorMessages from "@/messages/generator";
import reviewMessages from "@/messages/reviews";
import { reviewsEnabled } from "@/modules/reviews/server";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { Icon } from "@/app/_components/icon";
import { CreateForm, type CreateFormProps } from "./create-form";

export function generateMetadata() {
  return seoMetadata("/create");
}

/** Same length as a real printed link, so the design preview has the real density. */
const SAMPLE_QR_TEXT = shortLinkQrText(shortLinkUrl("https://ltqr.net", "abcdefg"), true);

export default async function CreatePage({ searchParams }: PageProps<"/[lang]/create">) {
  const [styleMessages, generator, copy, locale, to, review,editor,pageCopy] = await Promise.all([
    getMessages(codeStyle), getMessages(generatorMessages), getMessages(siteMessages), getLocale(), getHref(), getMessages(reviewMessages), getMessages(pageEditor),getMessages(pageMessages),
  ]);
  const c = copy.create;
  const price = formatPrice(locale, SKUS.permanent_single.amount, "EUR");
  const heading = (
    <header className="flex min-w-0 flex-col gap-3">
      <h1 className="font-display text-[38px] font-semibold leading-[1.05] tracking-[-.02em] text-balance [overflow-wrap:anywhere] lg:text-[58px]">
        {format(c.createTitle, { price })}
      </h1>
      <p className="text-[17px] text-muted">{c.lead}</p>
      <Suspense><CanceledNotice searchParams={searchParams} /></Suspense>
    </header>
  );
  const form = { editor,pageCopy,origin:site.url,price, styleMessages, sampleText: SAMPLE_QR_TEXT, copy: copy.formUi, locale, generator, labels: copy.dashboardUi, heading, reviewLabel: reviewsEnabled() ? review.decline : null };
  const points = [
    { icon: "edit", title: c.editTitle, text: c.editText },
    { icon: "download", title: c.downloadTitle, text: c.downloadText },
    { icon: "shield", title: c.worksTitle, text: copy.home.onlyStops },
  ] as const;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/create" />
      <SiteHeader />
      <main>
        <section className="bg-aqua-soft px-5 pt-8 pb-7 lg:pt-16 lg:pb-[76px]">
          <div className="mx-auto max-w-[1080px]">
            <Suspense fallback={<CreateFormFallback {...form} />}>
              <FormWithCredits {...form} searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
        <section className="px-5 py-8 lg:py-12">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-7">
          <ul className="grid gap-5 lg:grid-cols-3">
            {points.map(point => (
              <li key={point.icon} className="flex items-start gap-3">
                <Icon name={point.icon} className="mt-1 size-6 text-evergreen" />
                <div className="min-w-0">
                  <strong className="block text-[17px] font-semibold">{point.title}</strong>
                  <p className="text-[15px] text-muted">{point.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link href={to("/packs")} className="flex items-center gap-3 rounded-2xl bg-quiet px-4 py-4">
            <Icon name="stack" className="size-6 text-evergreen" />
            <span className="min-w-0 flex-1"><strong className="block text-[17px] font-semibold">{c.moreCodes}</strong>
              <span className="block text-[15px] text-muted">{format(c.moreCodesText, {
                price10: formatPrice(locale, SKUS.pack_10.amount, "EUR"), price50: formatPrice(locale, SKUS.pack_50.amount, "EUR"),
              })}</span>
            </span>
            <Icon name="chevron-right" className="text-muted" />
          </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

/** Reserve the streamed form's space. Native website checkout is available
 * in browsers without JavaScript, which cannot reveal the streamed segment. */
function CreateFormFallback(form: CreateFormProps) {
  return (
    <>
      <div className="create-stream-placeholder min-h-[800px] lg:min-h-[590px]">
        <div className="lg:max-w-[calc(100%-448px)]">{form.heading}</div>
        <p role="status" className="create-stream-loading mt-5 text-sm text-muted">{form.copy.loading}</p>
        <div aria-hidden="true" className="create-stream-loading mt-4 h-40 rounded-[20px] bg-white/70 lg:max-w-[calc(100%-448px)]" />
      </div>
      <noscript>
        <style>{".create-stream-placeholder{min-height:0;margin-bottom:20px}.create-stream-loading{display:none}"}</style>
        <CreateForm {...form} heading={undefined} noScript />
      </noscript>
    </>
  );
}

async function CanceledNotice({ searchParams }: { searchParams: PageProps<"/[lang]/create">["searchParams"] }) {
  const { canceled, sku } = await searchParams;
  if (isPackSku(sku)) redirect(`${(await getHref())("/packs")}#${sku}`);
  if (!canceled) return null;
  const copy = await getMessages(siteMessages);
  return <p role="status" className="rounded-[14px] bg-alert-soft px-4 py-3 text-ink">{copy.create.canceled}</p>;
}

/** Signed in with pack credits: the same form also offers "use 1 credit". */
async function FormWithCredits({searchParams,...form}: CreateFormProps & {searchParams:PageProps<"/[lang]/create">["searchParams"]}) {
  const initialKind=(await searchParams).kind==="page"?"page":"website";
  const user = await getCurrentUser();
  const count = user ? await creditBalance(user.id) : 0;
  if (count === 0) return <CreateForm {...form} initialKind={initialKind} />;
  const t = await getMessages(packsMessages);
  return <CreateForm {...form} initialKind={initialKind} credits={{
    count, locale: form.locale,
    t: { useCredit: t.credits.useCredit, making: t.credits.making, errors: t.credits.errors, destination: t.bulk.form.destination },
  }} />;
}
