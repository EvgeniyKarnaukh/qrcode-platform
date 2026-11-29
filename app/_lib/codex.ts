/**
 * The 10 rules (draft 1.0 from the business plan): order and honest status.
 * Texts live in messages/codex. Mark a rule "live" only when the product really does it.
 */
import type { CodexMessages } from "@/messages/codex/en";

export type RuleStatus = "live" | "with-plans" | "building";
export type RuleId = keyof CodexMessages["rules"];

export const RULE_STATUS_CLASS: Record<RuleStatus, string> = {
  live: "bg-evergreen-soft text-evergreen-deep",
  "with-plans": "bg-ground text-ink-soft border border-line-strong",
  building: "bg-ground text-ink-soft border border-line-strong",
};

export const CODEX_RULES: { id: RuleId; status: RuleStatus }[] = [
  { id: "neverOff", status: "live" },
  { id: "noHiddenTrials", status: "live" },
  { id: "renewalReminder", status: "with-plans" },
  { id: "easyCancel", status: "with-plans" },
  { id: "yourCodes", status: "building" },
  { id: "outliveUs", status: "building" },
  { id: "phishing", status: "building" },
  { id: "minimalData", status: "live" },
  { id: "correctCodes", status: "live" },
  { id: "humanSupport", status: "building" },
];
