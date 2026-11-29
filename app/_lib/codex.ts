/**
 * The 10 rules (draft 1.0 from the business plan): order and honest status.
 * Texts live in messages/codex. Mark a rule "live" only when the product really does it.
 */
import type { CodexMessages } from "@/messages/codex/en";

export type RuleStatus = "live" | "partly" | "with-plans" | "building";
export type RuleId = keyof CodexMessages["rules"];

export const RULE_STATUS_CLASS: Record<RuleStatus, string> = {
  live: "bg-evergreen-soft text-evergreen-deep",
  partly: "bg-evergreen-soft text-evergreen-deep",
  "with-plans": "bg-ground text-ink-soft border border-line-strong",
  building: "bg-ground text-ink-soft border border-line-strong",
};

/** Date the rules or a status last changed. Bump it with every change below. */
export const CODEX_UPDATED = "2026-11-29";

export const CODEX_RULES: { id: RuleId; status: RuleStatus }[] = [
  { id: "neverOff", status: "live" },
  { id: "noHiddenTrials", status: "live" },
  { id: "renewalReminder", status: "with-plans" },
  { id: "easyCancel", status: "with-plans" },
  { id: "yourCodes", status: "partly" },
  { id: "outliveUs", status: "building" },
  { id: "phishing", status: "building" },
  { id: "minimalData", status: "live" },
  { id: "correctCodes", status: "live" },
  { id: "humanSupport", status: "live" },
];
