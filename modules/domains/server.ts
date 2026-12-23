/** domains (server only): connect, check and disconnect customer domains. */
export { customDomainsEnabled } from "./server/config.ts";
export {
  addDomain,
  checkDomain,
  listActiveHosts,
  listDomains,
  mayUseHost,
  removeDomain,
  setDomainForAll,
} from "./server/domains.ts";
export { advanceDomains, recheckActiveDomains } from "./server/checks.ts";
export { resolveLinkHost } from "./server/resolve.ts";
