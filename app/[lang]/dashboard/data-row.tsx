"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { RowTitle, summaryClass } from "./compact-row";

/** A hash link from another page or the current page reveals the exports. */
export function DataRow({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function reveal() {
      if (window.location.hash === "#your-data" && ref.current) {
        ref.current.open = true;
        ref.current.scrollIntoView({ block: "start" });
      }
    }
    function onLink(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (link instanceof HTMLAnchorElement && link.pathname === location.pathname && link.hash === "#your-data") {
        if (ref.current) ref.current.open = true;
        requestAnimationFrame(reveal);
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    document.addEventListener("click", onLink);
    return () => {
      window.removeEventListener("hashchange", reveal);
      document.removeEventListener("click", onLink);
    };
  }, []);
  return <details id="your-data" ref={ref} className="group/row scroll-mt-4 rounded-card border border-line bg-surface">
    <summary data-testid="your-data-toggle" className={summaryClass}><RowTitle icon="download" title={title} /></summary>
    <div className="flex min-w-0 flex-col gap-3 px-4 pb-4 pt-1">{children}</div>
  </details>;
}
