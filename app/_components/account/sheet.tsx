"use client";

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

export function restoreAccountFocus(opener: HTMLElement | null) {
  const target = opener?.isConnected ? opener : (document.querySelector<HTMLElement>("[data-account-main-button]") ?? document.querySelector<HTMLElement>("[data-account-fallback]"));
  target?.focus({ preventScroll: true });
}

/**
 * The open prop is the sole source of truth. Do not listen to the asynchronous
 * native close event: closing one sheet and opening the next is synchronous.
 */
export function Sheet({ open, onClose, label, children, testId, busy = false, opener, dismissible = true, accountMenu = false, fullScreen = false }: {
  open: boolean; onClose: () => void; label: string; children: ReactNode;
  testId: string; accountMenu?: boolean; fullScreen?:boolean; busy?: boolean; dismissible?: boolean; opener?: RefObject<HTMLElement | null>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node || !open) return;
    const previous = opener?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    node.showModal();
    const first = node.querySelector<HTMLElement>("[data-sheet-focus]") ??
      node.querySelector<HTMLElement>("input:checked, input:not([type=hidden]):not([type=radio]), button:not(:disabled)");
    first?.focus({ preventScroll: true });
    return () => {
      if (node.open) node.close();
      restoreAccountFocus(previous);
    };
  }, [open, opener]);

  return <dialog ref={dialog} aria-label={label} data-testid={testId}
    className={`account-sheet ${fullScreen?"max-sm:!inset-0 max-sm:!h-dvh max-sm:!max-h-dvh max-sm:!rounded-none":""} text-left fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[24px] text-ink sm:inset-0 sm:m-auto sm:w-[440px] sm:max-w-[calc(100%-32px)] sm:rounded-[20px] sm:p-7 ${accountMenu ? "max-h-dvh bg-quiet px-3 pt-2.5 pb-[calc(20px+env(safe-area-inset-bottom))]" : "max-h-[90dvh] bg-white px-5 pt-7 pb-[calc(32px+env(safe-area-inset-bottom))]"}`}
    onCancel={event => { event.preventDefault(); if (!busy && dismissible) onClose(); }}
    onClick={event => {
      if (event.target !== event.currentTarget || busy || !dismissible) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    <div className="flex flex-col gap-[18px]">{children}</div>
  </dialog>;
}
