"use client";

import { useEffect, useRef, useState } from "react";
import { CONSENT_COOKIE, CONSENT_MAX_AGE, DENIED, serializeConsent, type Consent } from "@/modules/consent";
import type { ConsentMessages } from "@/messages/consent";
import { applyGoogleChoice, measure, readChoice } from "./measurement";

const button = "min-h-12 cursor-pointer rounded-control border border-line-strong bg-surface px-4 font-medium text-ink hover:border-ink focus-visible:outline-2";
const primary = "min-h-12 cursor-pointer rounded-control bg-evergreen px-4 font-semibold text-white hover:bg-evergreen-deep focus-visible:outline-2";

export function ConsentPanel({ t }: { t: ConsentMessages }) {
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState<Consent | null>(null);
  const [draft, setDraft] = useState<Consent>(DENIED);
  const dialog = useRef<HTMLDialogElement>(null);
  const banner = useRef<HTMLElement>(null);

  useEffect(() => {
    const saved = readChoice();
    queueMicrotask(() => { setChoice(saved); setReady(true); });
    applyGoogleChoice(saved ?? DENIED);
    const openSettings = () => {
      setDraft(readChoice() ?? DENIED);
      dialog.current?.showModal();
    };
    document.addEventListener("ltqr-cookie-settings", openSettings);
    const submit = (event: Event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || !form.querySelector('[name="consent"]:checked')) return;
      const path = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, "");
      if ((path === "/create" && form.querySelector('[name="destination"]')) ||
          (path === "/packs" && form.querySelector('[name="sku"]'))) {
        measure("begin_checkout", { currency: "EUR" });
      }
    };
    document.addEventListener("submit", submit, true);
    const url = new URL(location.href);
    if (url.searchParams.get("__signup") === "1") {
      measure("sign_up", { method: "email" });
      url.searchParams.delete("__signup");
      history.replaceState(history.state, "", url);
    }
    return () => {
      document.removeEventListener("ltqr-cookie-settings", openSettings);
      document.removeEventListener("submit", submit, true);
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
      root.style.setProperty("--cookie-banner-clearance", `${panel.offsetHeight + 8}px`);
    }
    function keepFocusVisible(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || panel.contains(target) || dialog.current?.open) return;
      requestAnimationFrame(() => {
        if (document.activeElement === target && target.getBoundingClientRect().bottom > panel.getBoundingClientRect().top) {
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
    document.cookie = `${CONSENT_COOKIE}=${serializeConsent(next)}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    const revoke = choice?.advertising && !next.advertising;
    setChoice(next);
    applyGoogleChoice(next);
    dialog.current?.close();
    // A loaded third-party script cannot be unloaded reliably.
    if (revoke) location.reload();
  }
  function settings() {
    setDraft(choice ?? DENIED);
    dialog.current?.showModal();
  }

  return <>
    {ready && !choice && <section ref={banner} data-testid="cookie-banner" aria-labelledby="cookie-title" className="fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-surface shadow-lg print:hidden">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
        <div className="max-w-[650px]">
          <h2 id="cookie-title" className="font-display font-semibold text-ink sm:text-lg">{t.title}</h2>
          <p className="text-[13px] leading-snug text-ink-soft sm:text-sm">
            {t.description}{" "}
            {/* On phones the third choice sits in the text, so the banner leaves the page readable. */}
            <button type="button" data-testid="cookie-banner-settings-mobile" className="cursor-pointer font-medium text-ink underline underline-offset-4 sm:hidden" onClick={settings}>{t.settings}</button>
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <button type="button" className={primary} onClick={() => save({ analytics: true, advertising: true })}>{t.accept}</button>
          <button type="button" data-testid="cookie-reject" className={primary} onClick={() => save(DENIED)}>{t.reject}</button>
          <button type="button" data-testid="cookie-banner-settings-desktop" className={`${button} hidden sm:block`} onClick={settings}>{t.settings}</button>
        </div>
      </div>
    </section>}
    <dialog ref={dialog} data-testid="cookie-dialog" aria-labelledby="cookie-settings-title" className="m-auto max-h-[90vh] w-[min(92vw,480px)] overflow-auto rounded-card border border-line bg-surface p-5 sm:p-6 text-ink backdrop:bg-black/50">
      <h2 id="cookie-settings-title" className="font-display text-2xl font-semibold">{t.settingsTitle}</h2>
      <div className="my-5 flex flex-col gap-4">
        <label className="flex items-start gap-3"><input type="checkbox" checked disabled className="mt-1 size-5" />
          <span><strong>{t.necessary}</strong><span className="block text-sm text-muted">{t.necessaryDescription}</span></span></label>
        <label className="flex items-start gap-3"><input type="checkbox" checked={draft.analytics} onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })} className="mt-1 size-5" />
          <span><strong>{t.analytics}</strong><span className="block text-sm text-muted">{t.analyticsDescription}</span></span></label>
        <label className="flex items-start gap-3"><input type="checkbox" checked={draft.advertising} onChange={(e) => setDraft({ ...draft, advertising: e.target.checked })} className="mt-1 size-5" />
          <span><strong>{t.advertising}</strong><span className="block text-sm text-muted">{t.advertisingDescription}</span></span></label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid="cookie-save-settings" className={primary} onClick={() => save(draft)}>{t.save}</button>
        <button type="button" data-testid="cookie-close-settings" className={button} onClick={() => dialog.current?.close()}>{t.close}</button>
      </div>
    </dialog>
  </>;
}
