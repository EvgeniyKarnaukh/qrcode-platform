"use client";

import { useEffect } from "react";
import { measurePurchase } from "./measurement";

export function PurchaseConversion({ sessionId, value }: { sessionId: string; value: number }) {
  useEffect(() => { measurePurchase(sessionId, value); }, [sessionId, value]);
  return null;
}
