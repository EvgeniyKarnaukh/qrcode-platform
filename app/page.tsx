import Link from "next/link";
import generatorMessages from "@/messages/generator";
import { FreeGenerator } from "./_components/free-generator";
import { LandingDirectory } from "./_components/landing/landing-page";
import { site } from "./_lib/site";
import { navLinkClass, SiteHeader } from "./_components/site-chrome";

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

export default function Home() {
  return (
    <div className="min-h-screen bg-ground">
      <SiteHeader>
        <a href="#permanent" className={navLinkClass}>
          Free or permanent
        </a>
        <a href="#uses" className={navLinkClass}>
          For business
        </a>
        <a href="#faq" className={navLinkClass}>
          Questions
        </a>
        <Link href="/dashboard" className={navLinkClass}>
          My codes
        </Link>
      </SiteHeader>

      <main>
        <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-18">
          <FreeGenerator m={generatorMessages} />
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
                  href="/create"
                  className="mt-auto inline-flex min-h-12 w-fit items-center justify-center rounded-control bg-evergreen px-5 font-semibold text-white no-underline hover:bg-evergreen-deep"
                >
                  Make a permanent code, {site.permanentPrice}
                </Link>
              </div>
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

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-6 px-6 py-8 text-sm text-muted">
          <span>{site.company}</span>
          <span>Free static codes work without us. Nothing to sign up for.</span>
        </div>
      </footer>
    </div>
  );
}
