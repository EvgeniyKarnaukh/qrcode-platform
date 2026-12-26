import { parseCodeList, type ListIssue } from "../domain/csv.ts";
import type { DestinationIssue } from "@/modules/codes";

export interface RowProblem {
  line: number;
  value: string;
  issue: DestinationIssue | "unsafe";
}
export type ListError =
  | { ok: false; reason: ListIssue }
  | { ok: false; reason: "invalid-rows"; problems: RowProblem[] }
  | { ok: false; reason: "not-enough-credits"; balance: number; needed: number };

export type CheckedRow = { destination: string; name: string | null };
export type CheckResult = ListError | { ok: true; count: number; balance: number; rows: CheckedRow[] };
export type ListValidation = ListError | { ok: true; items: CheckedRow[] };
export interface ValidationDeps {
  issue: (destination: string) => DestinationIssue | null;
  url: (destination: string) => string;
  name: (name: string) => string | null;
  unsafe: (destinations: string[]) => Promise<Set<string>>;
}

/** The exact same complete validation is used on preview and creation. */
export async function validateList(text: string, deps: ValidationDeps): Promise<ListValidation> {
  const parsed = parseCodeList(text);
  if (parsed.issue) return { ok: false, reason: parsed.issue };
  const problems: RowProblem[] = [];
  const items = parsed.rows.map(row => {
    const issue = deps.issue(row.destination);
    if (issue) problems.push({ line: row.line, value: row.destination, issue });
    return { destination: deps.url(row.destination), name: deps.name(row.name) };
  });
  if (problems.length) return { ok: false, reason: "invalid-rows", problems };
  const unsafe = await deps.unsafe(items.map(item => item.destination));
  if (unsafe.size) return { ok: false, reason: "invalid-rows", problems: parsed.rows
    .map((row, i) => ({ line: row.line, value: row.destination, issue: "unsafe" as const, url: items[i].destination }))
    .filter(row => unsafe.has(row.url)).map(({ line, value, issue }) => ({ line, value, issue })) };
  return { ok: true, items };
}

/** Preview accepts only read/check dependencies, not any credit or code mutation. */
export async function previewList(text: string, deps: ValidationDeps, readBalance: () => Promise<number>): Promise<CheckResult> {
  const validated = await validateList(text, deps);
  if (!validated.ok) return validated;
  const balance = await readBalance();
  const count = validated.items.length;
  if (balance < count) return { ok: false, reason: "not-enough-credits", balance, needed: count };
  return { ok: true, count, balance, rows: validated.items.slice(0, 5) };
}
