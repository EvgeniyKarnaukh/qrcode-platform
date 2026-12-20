"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { renderStyledSvg, type QrMatrix, type QrStyle } from "@/modules/qr-render";
import type { CodeStyleMessages } from "@/messages/code-style";
import { scansBack, type ScanResult } from "../../_lib/styled-download";

/** The styled picture, vector, as an <img> so nothing in it can run. */
export function StyledPicture({
  matrix,
  style,
  label,
  className,
  maxWidth,
}: {
  matrix: QrMatrix;
  style: QrStyle;
  label: string;
  className?: string;
  maxWidth?: number;
}) {
  const src = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderStyledSvg(matrix, style, { pixelWidth: 640 }))}`,
    [matrix, style],
  );
  // eslint-disable-next-line @next/next/no-img-element -- generated SVG, nothing to optimise
  return <img src={src} alt={label} className={`h-auto w-full ${className ?? ""}`} style={{ maxWidth }} />;
}

/**
 * Scans the styled picture in the browser after every change and says
 * whether it reads. Skipped for the plain style, which always reads.
 */
export function useScanCheck(matrix: QrMatrix | null, style: QrStyle, expected: string | null) {
  const deferred = useDeferredValue(style);
  const [result, setResult] = useState<{ key: string; value: ScanResult } | null>(null);
  const key = matrix && expected ? `${expected}|${JSON.stringify(deferred)}` : "";

  useEffect(() => {
    if (!matrix || !expected) return;
    let live = true;
    const timer = setTimeout(() => {
      scansBack(matrix, deferred, expected)
        .then((value) => live && setResult({ key, value }))
        .catch(() => live && setResult({ key, value: "fail" }));
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [matrix, deferred, expected, key]);

  if (!key) return null;
  return result?.key === key ? result.value : "checking";
}

export function ScanCheckNote({ state, t }: { state: ScanResult | "checking" | null; t: CodeStyleMessages }) {
  if (!state) return null;
  const tone = state === "ok" ? "text-evergreen-deep" : state === "checking" ? "text-muted" : "text-alert";
  return (
    <p role="status" aria-live="polite" className={`text-center text-sm ${tone}`}>
      {t.check[state]} {state === "ok" ? t.check.tip : null}
    </p>
  );
}
