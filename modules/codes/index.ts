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
export type { HostedContent, HostedType } from "./domain/content.ts";
export { HOSTED_TYPES, hostedContentFor, isHostedType, MAX_CONTENT_LENGTH } from "./domain/content.ts";
export type { LabelKind, CodeLabel, CodeFilters, CodeLabels } from "./domain/organization.ts";
export { LABEL_MAX_LENGTH, SEARCH_MAX_LENGTH, isLabelId, labelName, parseCodeFilters, filtersActive } from "./domain/organization.ts";
