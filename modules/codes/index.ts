/**
 * codes: dynamic QR codes (create, edit destination, archive).
 * Pure validation rules here; storage in ./server.ts.
 */
export type { SlugIssue } from "./domain/slug.ts";
export { createRandomSlug, getSlugIssue, normalizeSlug } from "./domain/slug.ts";
export type { DestinationIssue } from "./domain/destination.ts";
export { getDestinationIssue, normalizeHttpUrl } from "./domain/destination.ts";
export { NAME_MAX_LENGTH, normalizeName } from "./domain/name.ts";
export { shortLinkQrText, shortLinkUrl } from "./domain/short-link.ts";
