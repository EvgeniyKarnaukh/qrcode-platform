import Link from "next/link";
import type { ReactNode } from "react";
import { getHref } from "@/modules/i18n/server";
import { site } from "@/app/_lib/site";
import { LogoMark, SiteFooter } from "../site-chrome";
import { accountPrimary } from "../chrome-classes";

export const momentPrimary = `${accountPrimary} min-h-14 w-full max-w-[400px] sm:w-auto sm:min-w-[260px]`;
export const momentTextButton = "inline-flex min-h-11 items-center justify-center text-center font-semibold text-evergreen no-underline hover:underline [overflow-wrap:anywhere]";

export async function Moment({ children }: { children: ReactNode }) {
  const to = await getHref();
  return <div className="flex flex-col bg-white">
    <header className="flex h-[60px] items-center px-5">
      <Link href={to("/")} className="inline-flex min-h-11 items-center gap-2.5 font-display text-lg font-semibold no-underline [&>svg]:size-8"><LogoMark />{site.brandName}</Link>
    </header>
    <main className="mx-auto flex min-h-[calc(100dvh-60px)] w-full max-w-[824px] flex-col px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">{children}</main>
    <SiteFooter languages />
  </div>;
}

export function MomentWaiting({ children }: { children: ReactNode }) {
  return <p role="status" className="m-auto text-center text-muted">{children}</p>;
}

export function MomentMark() {
  return <span aria-hidden="true" className="[&>svg]:size-24"><LogoMark /></span>;
}

export function MomentContent({ picture, title, lead, children, note, testId, data }: {
  picture: ReactNode; title: ReactNode; lead?: ReactNode; children?: ReactNode; note?: ReactNode;
  testId?: string; data?: Record<`data-${string}`, string | number>;
}) {
  return <div data-testid={testId} {...data} className="flex min-w-0 flex-1 flex-col text-center [overflow-wrap:anywhere]">
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      {picture}
      <h1 className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-.02em] text-balance sm:text-[52px]">{title}</h1>
      {lead && <div className="max-w-[400px] text-[17px] text-balance text-muted">{lead}</div>}
      {children}
    </div>
    {note && <div className="mx-auto mt-4 max-w-[400px] text-[15px] text-muted">{note}</div>}
  </div>;
}
