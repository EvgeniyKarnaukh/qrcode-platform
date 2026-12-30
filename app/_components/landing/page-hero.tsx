import Link from "next/link";
import { getHref, getMessages } from "@/modules/i18n/server";
import { format, type Locale } from "@/modules/i18n";
import pageMessages from "@/messages/page";
import editorMessages from "@/messages/page-editor";
import siteMessages from "@/messages/site";
import { DAYS, parsePage, renderPage, type ArtId } from "@/modules/pages";
import type { LandingContent, LandingSlug } from "@/messages/landing";
import { site } from "@/app/_lib/site";

export async function PageHero({ content, slug, locale }: { content: LandingContent; slug: LandingSlug; locale: Locale }) {
  const [m, editor, copy, to] = await Promise.all([getMessages(pageMessages), getMessages(editorMessages), getMessages(siteMessages), getHref()]);
  const isForm = slug === "qr-code-contact-form";
  const isBooking = slug === "qr-code-for-appointments";
  const art: ArtId = isForm ? "office" : isBooking ? "salon" : "cafe";
  const name = editor.drawing[art];
  const sample = parsePage({
    v: 1, cover: { kind: "art", id: art }, name,
    phone: "+353 1 555 0100", email: "hello@example.com",
    address: !isForm && !isBooking ? "Dublin, Ireland" : "",
    hours: !isForm && !isBooking ? { timeZone: "Europe/Dublin", days: Object.fromEntries(DAYS.map(day => [day, [{ from: "08:00", to: "18:00" }]])) } : null,
    color: isForm ? "blue" : isBooking ? "violet" : "terracotta",
    show: { contact: !isForm, hours: !isForm && !isBooking, form: isForm, booking: isBooking },
  });
  const html = renderPage({
    content: sample, messages: m, lang: locale, slug: "EXAMPLE", now: new Date("2026-12-30T12:00:00Z"), origin: site.url, branded: true,
    form: isForm ? { message: true, date: false, stamp: "" } : null,
    booking: isBooking ? { enabled: true, label: editor.row.book, url: "https://example.com" } : null,
  }).html;
  return <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-16">
    <div className="min-w-0 space-y-5">
      <h1 className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-.02em] text-balance sm:text-[52px] lg:text-[60px]">{content.h1}</h1>
      <p className="max-w-[550px] text-lg text-muted">{content.intro}</p>
      <Link data-testid="page-landing-create" href={to("/create?kind=page")} className="inline-flex min-h-14 items-center justify-center rounded-xl bg-evergreen-deep px-6 py-3 text-center font-semibold text-white hover:bg-evergreen">{copy.dashboardUi.make}</Link>
    </div>
    <figure className="mx-auto w-full max-w-[360px]">
    <div inert className="overflow-hidden rounded-[26px] border-[6px] border-ink bg-white shadow-lg" aria-hidden="true">
      <iframe data-testid="page-landing-preview" title={format(editor.preview, { name })} sandbox="" srcDoc={html} tabIndex={-1}
        className="block w-full border-0 pointer-events-none" style={{ height: isForm ? 780 : isBooking ? 540 : 640 }} />
    </div>
    <figcaption className="mt-2 text-center text-sm text-muted">{format(editor.preview, { name })}</figcaption>
    </figure>
  </div>;
}
