"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/app/_components/icon";

/**
 * The code page and its designer are one server page: both have everything they need after the first load.
 * Moving between them only changes the address (?design=1), so it does not wait for the server.
 * Opening the address directly, reload and the browser's back button work as for any page.
 */
const useDesigning = (allowed: boolean) => useSearchParams().get("design") === "1" && allowed;

export function CodeScreen({ designable, detail, designer }: { designable: boolean; detail: ReactNode; designer: ReactNode }) {
  return useDesigning(designable) ? designer : detail;
}

/** A link between the two screens. A new tab or a copied link still opens the real address. */
export function ScreenLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onNavigate" | "prefetch"> & { href: string }) {
  return <Link {...props} href={href} prefetch={false} onNavigate={e => {
    e.preventDefault();
    window.history.pushState(null, "", href);
    window.scrollTo(0, 0);
  }} />;
}

type Target = { text: string; href: string };

/** From the designer back to the code, from the code back to the list. */
export function CodeBack({ designable, code, list, header = false }: { designable: boolean; code: Target; list: Target; header?: boolean }) {
  const designing = useDesigning(designable);
  const target = designing ? code : list;
  const props = header
    ? { "data-testid": "account-back", className: "inline-flex min-h-11 min-w-0 items-center gap-1 pr-2 font-medium text-muted no-underline hover:text-ink sm:hidden" }
    : { "data-testid": "code-back", className: "mb-3 hidden min-h-11 items-center gap-1 font-medium text-muted no-underline sm:inline-flex" };
  const content = header
    ? <><Icon name="chevron-left" className="size-[22px]" /><span className="[overflow-wrap:anywhere]">{target.text}</span></>
    : <><Icon name="chevron-left" />{target.text}</>;
  return designing ? <ScreenLink href={target.href} {...props}>{content}</ScreenLink> : <Link href={target.href} {...props}>{content}</Link>;
}
