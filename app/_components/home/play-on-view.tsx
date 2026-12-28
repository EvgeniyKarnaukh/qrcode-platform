"use client";

import { useEffect } from "react";

/** Starts each drawing's short motion once, when the visitor first sees it. Without it the drawings simply stand still. */
export function PlayOnView() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-seen", "");
        observer.unobserve(target);
      }
    }, { threshold: 0.35 });
    document.querySelectorAll("[data-play]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return null;
}
