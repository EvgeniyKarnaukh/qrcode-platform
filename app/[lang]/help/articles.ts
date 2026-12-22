import type { HelpSlug } from "@/messages/help";

export const HELP_GROUPS = {
  gettingStarted: ["create-free", "create-permanent", "sign-in", "edit-destination", "edit-content"],
  design: ["style-qr-code", "download-qr-code", "print-qr-code", "test-qr-code"],
  organization: ["buy-pack", "use-credits", "bulk-csv", "find-codes", "organize-codes", "archive-code"],
  account: ["export-data", "receipts", "scan-statistics", "manage-subscription", "report-abuse"],
} as const satisfies Record<string, readonly HelpSlug[]>;

// Each guide leads to the actual tool it describes; paths are locale-independent.
export const HELP_ACTIONS = {
  "create-free": "/",
  "create-permanent": "/create",
  "sign-in": "/login",
  "edit-destination": "/dashboard",
  "edit-content": "/dashboard",
  "style-qr-code": "/",
  "download-qr-code": "/",
  "print-qr-code": "/",
  "test-qr-code": "/",
  "buy-pack": "/packs",
  "use-credits": "/create",
  "bulk-csv": "/dashboard/bulk",
  "find-codes": "/dashboard",
  "organize-codes": "/dashboard",
  "archive-code": "/dashboard",
  "export-data": "/dashboard#your-data",
  receipts: "/dashboard/receipts",
  "scan-statistics": "/dashboard",
  "manage-subscription": "/dashboard",
  "report-abuse": "/report",
} as const satisfies Record<HelpSlug, string>;
