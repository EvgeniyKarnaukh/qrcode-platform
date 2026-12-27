"use client";
import { useState } from "react";
import { Icon } from "@/app/_components/icon";

export function CopySample({ sample, copy, copied }: { sample: string; copy: string; copied: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" data-testid="api-copy-sample" className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-sm font-medium text-[#e8f4f2] hover:underline focus-visible:outline-white"
    onClick={async () => {
      try { await navigator.clipboard.writeText(sample); setDone(true); }
      catch { setDone(false); }
    }}><Icon name={done ? "check" : "copy"} className="size-[18px]" /><span role="status">{done ? copied : copy}</span></button>;
}
