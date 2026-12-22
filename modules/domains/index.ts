/** domains: customers' own domains for short links (ADR 0015). Pure rules; the rest is in ./server.ts. */
export type { CustomDomain, DomainError, DomainStatus, DomainsView } from "./domain/domain.ts";
export { HOSTNAME_MAX, parseHostname } from "./domain/domain.ts";
