"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CONSENT_COOKIE, CONSENT_MAX_AGE, DENIED, serializeConsent, type Consent } from "@/modules/consent";
import type { ConsentMessages } from "@/messages/consent";
import { usePathname, useSearchParams } from "next/navigation";
import { applyGoogleChoice, clearAnalyticsCookies, pageChanged, readChoice, rememberLanding, signupCompleted } from "./measurement";

const button = "min-h-12 cursor-pointer rounded-control border border-line-strong bg-surface px-4 font-medium text-ink hover:border-ink focus-visible:outline-2";
const primary = "min-h-12 cursor-pointer rounded-control bg-evergreen px-4 font-semibold text-white hover:bg-evergreen-deep focus-visible:outline-2";

function writeChoice(next: Consent) {
  delete document.documentElement.dataset.cookieAnswer;
  document.cookie = `${CONSENT_COOKIE}=${serializeConsent(next)}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

function PageMeasurement() {
  const pathname = usePathname();
  const search = useSearchParams();
  useLayoutEffect(() => { pageChanged(); }, [pathname, search]);
  return null;
}

export function ConsentPanel({ t }: { t: ConsentMessages }) {
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState<Consent | null>(null);
  const [draft, setDraft] = useState<Consent>(DENIED);
  const dialog = useRef<HTMLDialogElement>(null);
  const banner = useRef<HTMLElement>(null);

  useEffect(() => {
    rememberLanding();
    // An answer tapped before this component was ready counts too.
    const early = document.documentElement.dataset.cookieAnswer;
    let saved = readChoice();
    if (!saved && early) {
      saved = early === "accept" ? { analytics: true, advertising: true } : DENIED;
      writeChoice(saved);
    }
    queueMicrotask(() => { setChoice(saved); setReady(true); });
    applyGoogleChoice(saved ?? DENIED);
    pageChanged();
    const openSettings = () => {
      setDraft(readChoice() ?? DENIED);
      dialog.current?.showModal();
    };
    document.addEventListener("ltqr-cookie-settings", openSettings);
    const url = new URL(location.href);
    if (url.searchParams.get("__signup") === "1") {
      signupCompleted();
      url.searchParams.delete("__signup");
      history.replaceState(history.state, "", url);
    }
    return () => {
      document.removeEventListener("ltqr-cookie-settings", openSettings);
    };
  }, []);

  // A non-modal fixed banner must not cover the control a keyboard user tabs to.
  // Reserve its measured height, including translated text at narrow widths.
  useEffect(() => {
    const element = banner.current;
    if (!ready || choice || !element) return;
    const root = document.documentElement;
    const panel = element;
    function updateClearance() {
      root.style.setProperty("--cookie-banner-clearance", `${panel.offsetHeight + 20}px`);
    }
    function keepFocusVisible(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || panel.contains(target) || dialog.current?.open) return;
      requestAnimationFrame(() => {
        if (document.activeElement !== target) return;
        const control = target.getBoundingClientRect();
        const card = panel.getBoundingClientRect();
        // On wide screens the card covers only the left: scrolling for a control beside it would close its open menu.
        if (control.bottom > card.top && control.left < card.right && control.right > card.left) {
          target.scrollIntoView({ block: "center", inline: "nearest" });
        }
      });
    }
    updateClearance();
    const observer = new ResizeObserver(updateClearance);
    observer.observe(element);
    document.addEventListener("focusin", keepFocusVisible);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", keepFocusVisible);
      root.style.removeProperty("--cookie-banner-clearance");
    };
  }, [ready, choice]);

  function save(next: Consent) {
    writeChoice(next);
    const revokeAnalytics = choice?.analytics && !next.analytics;
    const revoke = revokeAnalytics || (choice?.advertising && !next.advertising);
    setChoice(next);
    applyGoogleChoice(next);
    dialog.current?.close();
    // A loaded third-party script cannot be unloaded reliably.
    if (!next.analytics) clearAnalyticsCookies();
    if (revoke) location.reload();
    else pageChanged();
  }
  function settings() {
    setDraft(choice ?? DENIED);
    dialog.current?.showModal();
  }

  const linkStart = t.description.lastIndexOf(t.descriptionSettings);
  return <>
    <Suspense fallback={null}><PageMeasurement /></Suspense>
    {/* In the HTML from the start, but shown only when cookieQuestionScript finds no answer yet. */}
    {!choice && <section ref={banner} data-testid="cookie-banner" aria-labelledby="cookie-title" className={`${ready ? "" : "hidden in-data-[cookies=ask]:block"} fixed inset-x-3 bottom-3 z-40 rounded-[20px] bg-white p-4 shadow-[0_8px_32px_rgb(11_42_59_/_0.24)] sm:right-auto sm:w-[min(560px,calc(100%-24px))] print:hidden`}>
      <div className="flex flex-col gap-3">
        <h2 id="cookie-title" className="sr-only">{t.title}</h2>
        <p className="text-[15px] leading-snug text-ink">
          {t.description.slice(0, linkStart)}
          <button type="button" data-testid="cookie-banner-settings-mobile" className="cursor-pointer font-medium text-ink underline underline-offset-4 sm:hidden" onClick={settings}>{t.descriptionSettings}</button>
          <button type="button" data-testid="cookie-banner-settings-desktop" className="hidden cursor-pointer font-medium text-ink underline underline-offset-4 sm:inline" onClick={settings}>{t.descriptionSettings}</button>
          {t.description.slice(linkStart + t.descriptionSettings.length)}
        </p>
        <div className="grid grid-cols-2 gap-2 [&>button]:min-w-0 [&>button]:px-2 [&>button]:[overflow-wrap:anywhere]">
          <button type="button" data-testid="cookie-accept" data-cookie-answer="accept" className={primary} onClick={() => save({ analytics: true, advertising: true })}>{t.accept}</button>
          <button type="button" data-testid="cookie-reject" data-cookie-answer="reject" className={primary} onClick={() => save(DENIED)}>{t.reject}</button>
        </div>
      </div>
    </section>}
    <dialog ref={dialog} data-testid="cookie-dialog" aria-labelledby="cookie-settings-title" className="m-auto max-h-[90vh] w-[min(92vw,480px)] overflow-auto rounded-card border border-line bg-surface p-5 sm:p-6 text-ink backdrop:bg-black/50">
      <h2 id="cookie-settings-title" className="font-display text-2xl font-semibold">{t.settingsTitle}</h2>
      <div className="my-5 flex flex-col gap-4">
        <label className="flex items-start gap-3"><input type="checkbox" checked disabled className="mt-1 size-5" />
          <span><strong>{t.necessary}</strong><span className="block text-sm text-muted">{t.necessaryDescription}</span></span></label>
        <label className="flex items-start gap-3"><input type="checkbox" data-testid="cookie-analytics" checked={draft.analytics} onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })} className="mt-1 size-5" />
          <span><strong>{t.analytics}</strong><span className="block text-sm text-muted">{t.analyticsDescription}</span></span></label>
        <label className="flex items-start gap-3"><input type="checkbox" data-testid="cookie-advertising" checked={draft.advertising} onChange={(e) => setDraft({ ...draft, advertising: e.target.checked })} className="mt-1 size-5" />
          <span><strong>{t.advertising}</strong><span className="block text-sm text-muted">{t.advertisingDescription}</span></span></label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid="cookie-save-settings" className={primary} onClick={() => save(draft)}>{t.save}</button>
        <button type="button" data-testid="cookie-close-settings" className={button} onClick={() => dialog.current?.close()}>{t.close}</button>
      </div>
    </dialog>
  </>;
}
