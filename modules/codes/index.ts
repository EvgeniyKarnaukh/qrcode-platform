/**
 * codes: dynamic QR codes (create, edit destination, folders, archive).
 * Phase 0 ships the pure validation rules; storage and actions arrive in phase 1.
 */
export type { SlugIssue } from "./domain/slug.ts";
export { createRandomSlug, getSlugIssue, normalizeSlug } from "./domain/slug.ts";
export type { DestinationIssue } from "./domain/destination.ts";
export { getDestinationIssue, normalizeHttpUrl } from "./domain/destination.ts";
