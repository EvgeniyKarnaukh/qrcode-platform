import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import type { IconName } from "@/app/_components/icon";
import helpCatalog, { type HelpSlug } from "@/messages/help";
import { getHref, getMessages } from "@/modules/i18n/server";
import { HELP_GROUPS } from "./articles";
import { HelpDirectory } from "./help-directory";

const icons = { gettingStarted: "start", design: "design", organization: "stack", account: "shield" } as const satisfies Record<keyof typeof HELP_GROUPS, IconName>;
const startSlugs = ["edit-destination", "print-qr-code", "receipts", "manage-subscription"] as const satisfies readonly HelpSlug[];

export function generateMetadata() {
  return seoMetadata("/help");
}

export default async function HelpPage() {
  const [t, to] = await Promise.all([getMessages(helpCatalog), getHref()]);
  const guide = (slug: HelpSlug) => ({ slug, href: to(`/help/${slug}`), title: t.articles[slug].title, summary: t.articles[slug].summary });
  const groups = (Object.keys(HELP_GROUPS) as (keyof typeof HELP_GROUPS)[]).map(id => ({
    id, title: t[id], icon: icons[id], guides: HELP_GROUPS[id].map(guide),
  }));
  const { ask, search, searchExample, start, allGuides, nothing, write, writeText, results } = t;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SeoJsonLd path="/help" />
      <SiteHeader currentPath="/help" />
      <main className="mx-auto flex w-full max-w-[1064px] flex-1 flex-col gap-9 px-5 pt-8 pb-12 md:gap-16 md:px-8 md:pt-[72px] md:pb-[88px]">
        <HelpDirectory copy={{ ask, search, searchExample, start, allGuides, nothing, write, writeText, results }}
          groups={groups} start={startSlugs.map(guide)} supportHref={to("/support")} />
      </main>
      <SiteFooter />
    </div>
  );
}
