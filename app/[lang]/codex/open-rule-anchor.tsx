"use client";
import { useEffect } from "react";

/** Keep deep links useful even in browsers that do not reveal closed details on fragment navigation. */
export function OpenRuleAnchor() {
  useEffect(() => {
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      const rule = target?.closest<HTMLDetailsElement>("details");
      if (rule && !rule.open) {
        rule.open = true;
        rule.scrollIntoView({ block: "start" });
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return null;
}
