import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AccountHeader } from "@/app/_components/account/account-header";
import { Landscape } from "@/app/_components/account/landscape";
import { SiteFooter } from "@/app/_components/site-chrome";
import { Icon } from "@/app/_components/icon";

/** The page around the plan and its cancellation. On a phone the buttons sit at the bottom of the screen. */
export function PlanFrame({ back, loading, children }: { back: { text: string; href: string }; loading: string; children: ReactNode }) {
  return <div className="flex flex-col bg-white"><div className="flex min-h-dvh flex-col">
    <AccountHeader parent={back} />
    <main className="mx-auto flex w-full max-w-[824px] flex-1 flex-col sm:flex-none px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
      <Link href={back.href} className="mb-4 hidden min-h-11 items-center gap-1 self-start font-medium text-muted no-underline sm:inline-flex"><Icon name="chevron-left" />{back.text}</Link>
      <Suspense fallback={<p className="text-muted">{loading}</p>}>{children}</Suspense>
    </main>
    <Landscape className="max-sm:hidden" />
  </div><SiteFooter languages /></div>;
}
