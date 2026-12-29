"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

/** Next keeps visited pages hidden in Activity; their popovers must not share a target. */
export function PublicMenu({ menu, main, close, openIcon, closeIcon, children }: {
  menu: string; main: string; close: string; openIcon: ReactNode; closeIcon: ReactNode; children: ReactNode;
}) {
  const id = useId();
  const nav = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = nav.current;
    return () => { if (element?.matches(":popover-open")) element.hidePopover(); };
  }, []);
  return <>
    <button type="button" className="flex size-11 shrink-0 cursor-pointer items-center justify-center md:hidden" data-testid="public-menu-toggle"
      popoverTarget={id} aria-label={menu}>{openIcon}</button>
    <nav ref={nav} id={id} popover="auto" aria-label={main} data-testid="public-menu" className="public-menu">
      <div className="public-menu-title md:hidden">
        <h2 className="font-display text-[25px] font-semibold">{menu}</h2>
        <button type="button" aria-label={close} data-testid="public-menu-close" popoverTarget={id} popoverTargetAction="hide"
          className="flex size-11 items-center justify-center rounded-full bg-white">{closeIcon}</button>
      </div>
      {children}
    </nav>
  </>;
}
