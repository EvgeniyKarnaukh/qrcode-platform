import Link from "next/link";
import { Icon } from "@/app/_components/icon";
import type { HelpSlug } from "@/messages/help";

export type Guide = { slug: HelpSlug; href: string; title: string; summary: string };

export function GuideRows({ guides, testId = "help-article-link", searchResults = false }: { guides: readonly Guide[]; testId?: string; searchResults?: boolean }) {
  return (
    <ul className="min-w-0">
      {guides.map((guide) => (
        <li key={guide.slug} className="border-b border-line">
          <Link data-testid={testId} href={guide.href} prefetch={false}
            className={`flex ${searchResults ? "min-h-[58px]" : "min-h-[54px]"} items-center gap-3 py-2 text-[17px] leading-[1.35] font-medium text-ink no-underline hover:text-evergreen [overflow-wrap:anywhere]`}>
            <span className="min-w-0 flex-1">{guide.title}<span className="sr-only"> — {guide.summary}</span></span>
            <Icon name="chevron-right" className="size-[18px] text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function WriteToUs({ href, write, writeText }: { href: string; write: string; writeText: string }) {
  return (
    <Link data-testid="help-write" href={href} prefetch={false}
      className="flex min-h-[76px] items-center gap-3 rounded-2xl bg-evergreen-soft px-4 py-4 text-ink no-underline hover:text-evergreen [overflow-wrap:anywhere]">
      <Icon name="mail" className="size-[21px] text-evergreen" />
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-medium">{write}</span>
        <span className="block text-[15px] leading-snug text-muted">{writeText}</span>
      </span>
      <Icon name="chevron-right" className="size-[18px] text-muted" />
    </Link>
  );
}
