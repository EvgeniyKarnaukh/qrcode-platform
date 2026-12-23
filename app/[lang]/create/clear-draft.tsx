"use client";

import { useEffect } from "react";
import { clearDraft } from "./draft";

/** On the success page the draft has done its job. */
export function ClearDraft() {
  useEffect(clearDraft, []);
  return null;
}
