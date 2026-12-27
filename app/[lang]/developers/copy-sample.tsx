"use client";
import { useState } from "react";

export function CopySample({ sample, copy, copied }: { sample: string; copy: string; copied: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" data-testid="api-copy-sample" className="min-h-11 cursor-pointer rounded-control border border-[#789892] px-3 text-sm text-[#e8f4f2]"
    onClick={async () => {
      try { await navigator.clipboard.writeText(sample); setDone(true); }
      catch { setDone(false); }
    }}><span role="status">{done ? copied : copy}</span></button>;
}
