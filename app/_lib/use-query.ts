"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};

/**
 * A value from the page's address, read in the browser. The server render and the first client
 * render see null, so the page can be prerendered whole: one small file instead of a static part
 * plus a second part rendered per visit. No Suspense, so nothing the visitor already typed is lost.
 */
export function useQueryParam(name: string): string | null {
  return useSyncExternalStore(subscribe, () => new URLSearchParams(window.location.search).get(name), () => null);
}
