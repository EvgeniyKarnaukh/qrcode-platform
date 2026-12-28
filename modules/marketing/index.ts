/** marketing: waitlist for products not on sale yet. Pure rules here; storage in ./server.ts. */
export type { BillingPeriod, WaitlistIssue, WaitlistPlan, WaitlistSignup } from "./domain/waitlist.ts";
export { BILLING_PERIODS, COMPANY_MAX_LENGTH, parseWaitlistSignup, WAITLIST_PLANS } from "./domain/waitlist.ts";
export { FOUND_OPTIONS, SOURCE_COOKIE, SOURCE_MAX_AGE, parseSource, sourceFrom, updateSource, type Attribution, type FoundOption } from "./domain/source.ts";
export { CHANNELS, shareInput, shareUrl, type Channel, type ShareInput } from "./domain/share.ts";
