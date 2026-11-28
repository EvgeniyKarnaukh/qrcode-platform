/**
 * core: shared primitives every other module may use.
 * Public API only. Keep it free of framework and vendor imports.
 */
export type { Result } from "./result.ts";
export { ok, err } from "./result.ts";
