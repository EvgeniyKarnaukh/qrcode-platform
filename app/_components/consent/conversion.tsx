"use client";

import { useEffect } from "react";
import { readChoice } from "./measurement";

export function PurchaseConversion({ sessionId, value, item }: { sessionId: string; value: number; item: string }) {
  useEffect(() => {
    const choice = readChoice();
    if (choice?.analytics || choice?.advertising) {
      void import("./google-runtime").then(module => module.measurePurchase(sessionId, value, item)).catch(() => {});
    }
  }, [sessionId, value, item]);
  return null;
}
