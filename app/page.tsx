import Link from "next/link";
import { FreeGenerator } from "./_components/free-generator";
import { site } from "./_lib/site";
import { navLinkClass, SiteHeader } from "./_components/site-chrome";
import { ShieldIcon } from "./_components/free-generator";

const USES = [
  { title: "Restaurants", text: "Update the menu without reprinting table cards." },
  { title: "Packaging", text: "One code on the box, years of shelf life." },
  { title: "Agencies", text: "Manage client codes in one place, 10 or 50 at a time." },
  { title: "Events and signs", text: "Point the same poster at this year's programme." },
];

type RuleStatus = "live" | "with-plans" | "building";

const RULE_STATUS: Record<RuleStatus, { label: string; className: string }> = {
  live: { label: "In place", className: "bg-evergreen-soft text-evergreen-deep" },
  "with-plans": { label: "From day one of plans", className: "bg-ground text-ink-soft border border-line-strong" },
  building: { label: "In progress", className: "bg-ground text-ink-soft border border-line-strong" },
};

/** Draft 1.0 of the rules from the business plan. Mark a rule "live" only when the product really does it. */
const RULES: { title: string; text: string; status: RuleStatus }[] = [
  {
    title: "A printed code never switches off",
    text: "Even if you stop paying. After a plan ends, the code keeps opening your last link.",
    status: "live",
  },
  {
    title: "No hidden trials",
    text: "You see the price before you make a code. Nothing turns into a paid plan without your yes.",
    status: "live",
  },
  {
    title: "A reminder before every renewal",
    text: "An email before each charge, for companies too.",
    status: "with-plans",
  },
  {
    title: "Cancel in two clicks",
    text: "No phone calls, no chain of retention offers.",
    status: "with-plans",
  },
  {
    title: "Your codes belong to you",
    text: "Use your own domain, and export every code and link as CSV or JSON.",
    status: "building",
  },
  {
    title: "Codes outlive the company",
    text: "Short link domains paid years ahead, and a written plan to hand over redirects if we ever close.",
    status: "building",
  },
  {
    title: "Protection from phishing",
    text: "Links checked against lists of harmful sites, and a reply to every report within 24 hours.",
    status: "building",
  },
  {
    title: "Minimum data about scans",
    text: "We record only the time, country and device of a scan. No IP addresses, no cookies on people who scan.",
    status: "live",
  },
  {
    title: "Technically correct codes",
    text: "Made to the ISO/IEC 18004 standard with strong error correction, and a contrast check before you download.",
    status: "live",
  },
  {
    title: "Support from a person",
    text: "A real person answers within 2 working days.",
    status: "building",
  },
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
        <Link href="/pricing" className={navLinkClass}>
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
        <Link href="/dashboard" className={navLinkClass}>
          My codes
        </Link>
      </SiteHeader>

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

        <section id="promise" aria-labelledby="promise-title" className="scroll-mt-4 border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 py-18">
            <div className="flex flex-col gap-4 rounded-card bg-evergreen-soft p-7 sm:flex-row sm:items-start sm:p-10">
              <span className="flex-none text-evergreen-deep">
                <ShieldIcon size={40} />
              </span>
              <div className="flex flex-col gap-3">
                <h2 id="promise-title" className="font-display text-[30px] leading-tight font-semibold text-evergreen-deep sm:text-4xl">
                  Your QR code will never stop working. Even if you stop paying us.
                </h2>
                <p className="max-w-[720px] text-lg text-evergreen-ink">
                  Other generators switch codes off when a subscription ends, after the menu or the box is already
                  printed. We do not. A paid code stops only if it is used for fraud, or the payment is refunded or
                  disputed.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-display text-2xl font-semibold">10 rules we hold ourselves to</h3>
              <p className="max-w-[720px] text-muted">
                There is no common standard for QR code companies, so we wrote our own. Each rule shows honestly
                whether it is already in place.
              </p>
            </div>
            <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {RULES.map((rule, index) => {
                const status = RULE_STATUS[rule.status];
                return (
                  <li key={rule.title} className="flex gap-4 rounded-card border border-line bg-surface p-6">
                    <span aria-hidden="true" className="font-display text-2xl font-semibold text-muted">
                      {index + 1}
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <strong className="font-semibold">{rule.title}</strong>
                      <span className="text-muted">{rule.text}</span>
                      <span className={`mt-1 self-start rounded-full px-2.5 py-0.5 text-sm font-medium ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
            <Link href="/pricing" className="w-fit font-semibold text-evergreen">
              See prices: pay once, from €29
            </Link>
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
