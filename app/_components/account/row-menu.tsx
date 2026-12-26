"use client";

import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Icon } from "../icon";
import { accountQuiet } from "../chrome-classes";
import { Sheet, restoreAccountFocus } from "./sheet";

const desktopQuery = "(min-width: 640px)";
function subscribe(callback: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const isDesktop = () => window.matchMedia(desktopQuery).matches;

export type RowMenuAction = { label: string; testId: string; danger?: boolean; run: () => void }
  | { label: string; testId: string; downloadHref: string };

export function RowMenu({ open, onOpen, onClose, label, name, subtitle, actions, closeText, testId, busy = false, error, desktopSubtitle }: {
  open: boolean; onOpen: (button: HTMLButtonElement) => void; onClose: () => void;
  label: string; name: string; subtitle: ReactNode; actions: RowMenuAction[];
  closeText: string; testId: string; busy?: boolean; error?: string; desktopSubtitle?: ReactNode;
}) {
  const desktop = useSyncExternalStore(subscribe, isDesktop, () => false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Keep the focus/listener lifecycle tied to opening the panel, not to an action's pending state.
  const latest = useRef({ onClose, busy });
  useLayoutEffect(() => { latest.current = { onClose, busy }; }, [onClose, busy]);
  useLayoutEffect(() => {
    const node = panel.current;
    const trigger = button.current;
    if (!open || !desktop || !node || !trigger) return;
    // Open upwards when the end of the menu is off the screen or under something fixed, such as the
    // cookie bar, and there is room above.
    const box = node.getBoundingClientRect();
    const last = document.elementFromPoint(box.left + box.width / 2, box.bottom - 8);
    if (!(last && node.contains(last)) &&
        trigger.getBoundingClientRect().top > node.offsetHeight) {
      node.style.top = "auto";
      node.style.bottom = "calc(100% + 4px)";
    }
    node.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    const close = () => { if (!latest.current.busy) latest.current.onClose(); };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !node.contains(event.target) && !trigger.contains(event.target)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
    };
    // A scroll that ended just before the tap still reports its event after the menu opens.
    // Only a page that really moved under the menu closes it.
    const openedAt = trigger.getBoundingClientRect().top;
    const scroll = (event: Event) => {
      if (event.target instanceof Node && node.contains(event.target)) return;
      if (Math.abs(trigger.getBoundingClientRect().top - openedAt) > 4) close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    document.addEventListener("scroll", scroll, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("scroll", scroll, true);
      restoreAccountFocus(trigger);
    };
  }, [open, desktop]);

  const items = <div className="flex flex-col">
    {actions.map(action => "downloadHref" in action ? <a key={action.testId} data-testid={action.testId} href={action.downloadHref} download
      className="flex min-h-[52px] items-center py-2 text-[17px] font-medium text-ink no-underline [overflow-wrap:anywhere]">{action.label}</a> : <button key={action.testId} type="button" data-testid={action.testId}
      disabled={busy} onClick={action.run}
      className={`min-h-[52px] w-full cursor-pointer py-2 text-left text-[17px] font-medium [overflow-wrap:anywhere] disabled:opacity-50 ${action.danger ? "text-alert" : "text-ink"}`}>
      {action.label}
    </button>)}
  </div>;
  const feedback = error && <p role="alert" className="text-alert [overflow-wrap:anywhere]">{error}</p>;
  return <div className="relative shrink-0">
    <button ref={button} type="button" data-testid={testId} aria-label={label}
      aria-haspopup="dialog" aria-expanded={open} disabled={busy}
      onClick={event => open ? onClose() : onOpen(event.currentTarget)}
      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-control text-muted hover:bg-quiet disabled:opacity-50">
      <Icon name="dots" className="size-[22px]" />
    </button>
    {open && (desktop
      ? <div role="dialog" aria-label={label} ref={panel} data-testid={`${testId}-panel`}
          className="absolute right-0 top-[calc(100%+4px)] z-20 w-[230px] rounded-[14px] border border-line bg-white px-3.5 py-1.5 shadow-[0_12px_32px_rgb(11_42_59_/_0.16)]">
          {desktopSubtitle && <div className="border-b border-line py-2 text-sm text-muted [overflow-wrap:anywhere]">{desktopSubtitle}</div>}{feedback}{items}
        </div>
      : <Sheet open onClose={onClose} label={label} testId={`${testId}-panel`} busy={busy} opener={button}>
          <div className="[overflow-wrap:anywhere]">
            <h2 className="text-lg font-semibold">{name}</h2>
            <div className="text-[15px]">{subtitle}</div>
          </div>
          {feedback}{items}
          <button type="button" disabled={busy} data-testid={`${testId}-close`} className={accountQuiet} onClick={onClose}>{closeText}</button>
        </Sheet>)}
  </div>;
}
