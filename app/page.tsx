import Link from "next/link";
import { FreeGenerator } from "./_components/free-generator";
import { site } from "./_lib/site";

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
    q: "What if your company closes?",
    a: "[Escrow or handover policy, to be written with legal.]",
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

function LogoMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="flex-none">
      <rect width="32" height="32" rx="6" fill="#141B2B" />
      <path
        fill="#FFFFFF"
        d="M6 6h8v8H6zm2 2v4h4V8zM18 6h8v8h-8zm2 2v4h4V8zM6 18h8v8H6zm2 2v4h4v-4zM18 18h3v3h-3zm5 0h3v3h-3zm-5 5h3v3h-3zm5 0h3v3h-3z"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-ground">
      <header className="border-b border-line">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4"
        >
          <Link href="/" className="flex items-center gap-2.5 text-ink no-underline">
            <LogoMark />
            <span className="font-display text-lg font-semibold">{site.brandName}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <a href="#permanent" className="px-3 py-2.5 font-medium text-ink no-underline hover:text-evergreen">
              Free or permanent
            </a>
            <a href="#uses" className="px-3 py-2.5 font-medium text-ink no-underline hover:text-evergreen">
              For business
            </a>
            <a href="#faq" className="px-3 py-2.5 font-medium text-ink no-underline hover:text-evergreen">
              Questions
            </a>
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-18">
          <FreeGenerator />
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
                <p className="mt-auto inline-flex w-fit items-center rounded-full border border-line-strong px-3 py-1 text-sm font-medium text-ink-soft">
                  Coming soon
                </p>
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
