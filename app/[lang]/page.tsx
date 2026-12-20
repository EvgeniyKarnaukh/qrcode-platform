import Link from "next/link";
import generatorCatalog from "@/messages/generator";
import { FreeGenerator, ShieldIcon } from "@/app/_components/free-generator";
import { LandingDirectory } from "@/app/_components/landing/landing-page";
import { site } from "@/app/_lib/site";
import { navLinkClass, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { CODEX_RULES, RULE_STATUS_CLASS } from "@/app/_lib/codex";
import { getHref, getMessages } from "@/modules/i18n/server";
import codexMessages from "@/messages/codex";
import codeStyle from "@/messages/code-style";

const USES = [
  { title: "Restaurants", text: "Update the menu without reprinting table cards." },
  { title: "Packaging", text: "One code on the box, years of shelf life." },
  { title: "Agencies", text: "Manage client codes in one place, 10 or 50 at a time." },
  { title: "Events and signs", text: "Point the same poster at this year's programme." },
];

const FAQ = [
  {
    q: "Is the free code really free?",
    a: "Yes. No sign-up, no watermark, no limit on downloads. The link is stored in the picture itself, so it works without us.",
  },
  {
    q: "Is there really no subscription?",
    a: "Yes. A permanent code is a one-time payment. Teams can choose a monthly plan for extra features.",
  },
  {
    q: "Can I move my free code to a permanent one?",
    a: "A free code holds the link itself, so it cannot be edited. A permanent code is a new picture you print once.",
  },
];

export default async function Home() {
  const [codex, generatorMessages, styleMessages, to] = await Promise.all([
    getMessages(codexMessages),
    getMessages(generatorCatalog),
    getMessages(codeStyle),
    getHref(),
  ]);
  return (
    <div className="min-h-screen bg-ground">
      <SiteHeader>
        <Link href={to("/pricing")} className={navLinkClass}>
          Pricing
        </Link>
        <a href="#promise" className={navLinkClass}>
          Our promise
        </a>
        <a href="#uses" className={navLinkClass}>
          For business
        </a>
        <a href="#faq" className={navLinkClass}>
          Questions
        </a>
        <Link href={to("/dashboard")} className={navLinkClass}>
          My codes
        </Link>
      </SiteHeader>

      <main>
        <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-18">
          <FreeGenerator m={generatorMessages} styleMessages={styleMessages} />
        </section>

        <section id="permanent" aria-labelledby="how" className="scroll-mt-4 border-t border-line bg-surface">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-18">
            <h2 id="how" className="font-display text-[30px] font-semibold sm:text-4xl">
              Free or permanent. Your choice.
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-card border border-line p-7">
                <h3 className="text-xl font-semibold">Free static code</h3>
                <p className="text-muted">The link is baked into the picture. Great for things you will never change.</p>
                <ul className="flex list-disc flex-col gap-1.5 pl-5">
                  <li>Unlimited downloads, PNG and SVG</li>
                  <li>No sign-up, no watermark</li>
                  <li>Cannot be edited after printing</li>
                </ul>
              </div>
              <div className="flex flex-col gap-3 rounded-card border-2 border-evergreen p-7">
                <h3 className="text-xl font-semibold">Permanent dynamic code, {site.permanentPrice} once</h3>
                <p className="text-muted">The picture points to us, we forward to your link. Change it any time.</p>
                <ul className="flex list-disc flex-col gap-1.5 pl-5">
                  <li>Edit the destination after printing</li>
                  <li>Scan counts by day, country and device</li>
                  <li>Works forever, written into our terms</li>
                </ul>
                <Link
                  href={to("/create")}
                  className="mt-auto inline-flex min-h-12 w-fit items-center justify-center rounded-control bg-evergreen px-5 font-semibold text-white no-underline hover:bg-evergreen-deep"
                >
                  Make a permanent code, {site.permanentPrice}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="promise" aria-labelledby="promise-title" className="scroll-mt-4 border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 py-18">
            <div className="flex flex-col gap-4 rounded-card bg-evergreen-soft p-7 sm:flex-row sm:items-start sm:p-10">
              <span className="flex-none text-evergreen-deep">
                <ShieldIcon size={40} />
              </span>
              <div className="flex flex-col gap-3">
                <h2 id="promise-title" className="font-display text-[30px] leading-tight font-semibold text-evergreen-deep sm:text-4xl">
                  {codex.promiseTitle}
                </h2>
                <p className="max-w-[720px] text-lg text-evergreen-ink">{codex.promiseText}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-display text-2xl font-semibold">{codex.rulesTitle}</h3>
              <p className="max-w-[720px] text-muted">{codex.rulesLead}</p>
            </div>
            <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {CODEX_RULES.map((rule, index) => (
                <li key={rule.id} className="flex gap-4 rounded-card border border-line bg-surface p-6">
                  <span aria-hidden="true" className="font-display text-2xl font-semibold text-muted">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <strong className="font-semibold">{codex.rules[rule.id].title}</strong>
                    <span className="text-muted">{codex.rules[rule.id].text}</span>
                    <span
                      className={`mt-1 self-start rounded-full px-2.5 py-0.5 text-sm font-medium ${RULE_STATUS_CLASS[rule.status]}`}
                    >
                      {codex.status[rule.status]}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <Link href={to("/codex")} className="w-fit font-semibold text-evergreen">
                {codex.readAll}
              </Link>
              <Link href={to("/pricing")} className="w-fit font-semibold text-evergreen">
                {codex.seePrices}
              </Link>
            </div>
          </div>
        </section>

        <section id="uses" aria-labelledby="who" className="scroll-mt-4 border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-18">
            <h2 id="who" className="font-display text-[30px] font-semibold sm:text-4xl">
              Made for print that lasts
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {USES.map((use) => (
                <div key={use.title} className="flex flex-col gap-2 rounded-card border border-line bg-surface p-6">
                  <strong className="font-semibold">{use.title}</strong>
                  <span className="text-muted">{use.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="QR code types" className="border-t border-line">
          <div className="mx-auto max-w-[1200px] px-6 py-18">
            <LandingDirectory />
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-4 border-t border-line bg-surface">
          <div className="mx-auto flex max-w-[800px] flex-col gap-4 px-6 py-18">
            <h2 id="faq-title" className="mb-2 font-display text-[30px] font-semibold sm:text-4xl">
              Questions
            </h2>
            {FAQ.map((item) => (
              <details key={item.q} className="border-b border-line py-4">
                <summary className="cursor-pointer text-[17px] font-semibold">{item.q}</summary>
                <p className="mt-3 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter tagline="Free static codes work without us. Nothing to sign up for." />
    </div>
  );
}
