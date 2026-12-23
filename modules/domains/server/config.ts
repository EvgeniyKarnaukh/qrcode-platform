import "server-only";
import { optionalEnv } from "@/modules/core/server";

/**
 * The switch (ADR 0015). CUSTOM_DOMAINS_TARGET=customers.ltqr.net turns own domains on; without it
 * nobody can connect one and /pricing still says "coming". Domains already connected keep working.
 */
export const domainsTarget = () => optionalEnv("CUSTOM_DOMAINS_TARGET")?.toLowerCase();
export const customDomainsEnabled = () => Boolean(domainsTarget());

/** The record each customer sets. The first label is theirs alone, so it also proves who set it. */
export const targetFor = (token: string) => `${token}.${domainsTarget() ?? "customers.ltqr.net"}`;

/** The Cloudflare zone behind the target: customers.ltqr.net → ltqr.net. */
export const zoneName = () => (domainsTarget() ?? "customers.ltqr.net").split(".").slice(1).join(".");

/** e2e only: a local server that stands in for DNS and the customer's domain. Never read in production. */
export const testBase = () => (process.env.VERCEL_ENV === "production" ? undefined : optionalEnv("CUSTOM_DOMAINS_TEST_BASE"));
