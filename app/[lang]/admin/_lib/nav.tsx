"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";

export function AdminNav({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const nav = ref.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && active) nav.scrollLeft = Math.max(0, active.offsetLeft - (nav.clientWidth - active.clientWidth) / 2);
  });
  return <nav ref={ref} aria-label={label} className="relative flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">{children}</nav>;
}
