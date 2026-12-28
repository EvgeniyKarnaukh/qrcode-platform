import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import * as nodeModule from "node:module";
import type { ResolveFnOutput, ResolveHookContext } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/**
 * Tests of server code without a network: the real module under test, with only the outside world
 * (database, Stripe, Cloudflare) replaced. Used by the regression tests of docs/agents/reports/C-16.md.
 */

type Resolve = (specifier: string, context: ResolveHookContext) => ResolveFnOutput;
// Node >=22.18 supports synchronous hooks; the repository still uses Node 20 types.
const { registerHooks } = nodeModule as typeof nodeModule & {
  registerHooks(hooks: { resolve: (specifier: string, context: ResolveHookContext, nextResolve: Resolve) => ResolveFnOutput }): void;
};

const root = fileURLToPath(new URL("../", import.meta.url));
const registry: Record<string, Record<string, unknown>> = {};
Object.assign(globalThis, { __testStubs: registry });

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    if (Object.hasOwn(registry, specifier)) {
      const key = JSON.stringify(specifier);
      const source = Object.keys(registry[specifier])
        .map((name) => `export const ${name} = globalThis.__testStubs[${key}].${name};`)
        .join("\n");
      return { url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true };
    }
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = join(root, specifier.slice(2));
    const file = [`${base}.ts`, join(base, "index.ts")].find((candidate) => existsSync(candidate));
    return nextResolve(file ? pathToFileURL(file).href : specifier, context);
  },
});

/** Replaces these imports, as they are written in the code, for modules loaded after this call. */
export function stubImports(stubs: Record<string, Record<string, unknown>>) {
  Object.assign(registry, stubs);
}

export type Row = Record<string, unknown>;
type DbError = { message: string; code?: string };
type Result = { data: unknown; error: DbError | null; count: number | null };
export interface DbRequest {
  table: string;
  action: "select" | "insert" | "update" | "upsert" | "delete";
}

/**
 * The part of the Supabase client our server code uses, over plain arrays. Every request takes a
 * turn of the event loop, so concurrent calls interleave as they do over a network.
 */
export class FakeDb {
  tables: Record<string, Row[]>;
  /** Unique keys per table, e.g. { credit_ledger: ["id"] }. A violation answers 23505, as Postgres does. */
  unique: Record<string, string[]>;
  /** Column defaults per table, e.g. { codes: { status: "pending_payment" } }. */
  defaults: Record<string, Row> = {};
  /** Runs before each request. Return an error to fail it, or wait to hold it back. */
  before: (request: DbRequest) => DbError | void | Promise<DbError | void> = () => {};
  /** Runs after each request was carried out, before its answer reaches the code. */
  after: (request: DbRequest) => void | Promise<void> = () => {};
  rpcs: Record<string, (args: Row) => unknown> = {};
  private clock = 0;

  constructor(tables: Record<string, Row[]>, unique: Record<string, string[]> = {}) {
    this.tables = tables;
    this.unique = unique;
  }

  from(table: string) {
    return new Query(this, table);
  }

  async rpc(name: string, args: Row) {
    if (!this.rpcs[name]) throw new Error(`no fake for rpc ${name}`);
    return { data: this.rpcs[name](args), error: null };
  }

  /** Like the touch_updated_at trigger: every update has a new time. */
  now() {
    return new Date(Date.UTC(2026, 11, 23) + ++this.clock * 1000).toISOString();
  }
}

class Query implements PromiseLike<Result> {
  private filters: ((row: Row) => boolean)[] = [];
  private action: DbRequest["action"] = "select";
  private values: Row[] = [];
  private conflict: { key: string; ignore: boolean } | null = null;
  private one: "single" | "maybe" | null = null;
  private window: [number, number] | null = null;
  private returnsRows = true;

  private db: FakeDb;
  private table: string;

  constructor(db: FakeDb, table: string) {
    this.db = db;
    this.table = table;
  }

  select() {
    this.returnsRows = true;
    return this;
  }
  insert(values: Row | Row[]) {
    return this.write("insert", values);
  }
  update(values: Row) {
    return this.write("update", values);
  }
  upsert(values: Row | Row[], options: { onConflict: string; ignoreDuplicates?: boolean }) {
    this.conflict = { key: options.onConflict, ignore: options.ignoreDuplicates ?? false };
    return this.write("upsert", values);
  }
  delete() {
    return this.write("delete", []);
  }
  private write(action: DbRequest["action"], values: Row | Row[]) {
    this.action = action;
    this.values = [values].flat();
    this.returnsRows = false;
    return this;
  }

  eq = (key: string, value: unknown) => this.where((row) => row[key] === value);
  neq = (key: string, value: unknown) => this.where((row) => row[key] !== value);
  is = (key: string, value: unknown) => this.where((row) => (row[key] ?? null) === value);
  in = (key: string, values: unknown[]) => this.where((row) => values.includes(row[key]));
  lt = (key: string, value: string) => this.where((row) => String(row[key]) < value);
  gte = (key: string, value: string) => this.where((row) => String(row[key]) >= value);
  lte = (key: string, value: string) => this.where((row) => String(row[key]) <= value);
  not = (key: string, _op: "is", value: unknown) => this.where((row) => (row[key] ?? null) !== value);
  private where(filter: (row: Row) => boolean) {
    this.filters.push(filter);
    return this;
  }

  order() {
    return this;
  }
  limit(count: number) {
    return this.range(0, count - 1);
  }
  range(from: number, to: number) {
    this.window = [from, to];
    return this;
  }
  returns() {
    return this;
  }
  abortSignal() {
    return this;
  }
  single() {
    this.one = "single";
    return this;
  }
  maybeSingle() {
    this.one = "maybe";
    return this;
  }

  then<A = Result, B = never>(done?: ((value: Result) => A | PromiseLike<A>) | null, failed?: ((reason: unknown) => B | PromiseLike<B>) | null) {
    return this.run().then(done, failed);
  }

  private async run(): Promise<Result> {
    const request = { table: this.table, action: this.action };
    await new Promise((resolve) => setImmediate(resolve));
    const refused = await this.db.before(request);
    if (refused) return { data: null, error: refused, count: null };
    const { rows, error } = this.apply();
    // A copy: the caller holds what the database said at this moment.
    let data = structuredClone(rows);
    await this.db.after(request);
    if (error) return { data: null, error, count: null };
    const count = data.length;
    if (!this.returnsRows) return { data: null, error: null, count };
    if (this.window) data = data.slice(this.window[0], this.window[1] + 1);
    if (this.one === "single" && data.length !== 1) return { data: null, error: { message: "not exactly one row", code: "PGRST116" }, count };
    return { data: this.one ? (data[0] ?? null) : data, error: null, count };
  }

  private apply(): { rows: Row[]; error: DbError | null } {
    const table = (this.db.tables[this.table] ??= []);
    const matching = table.filter((row) => this.filters.every((filter) => filter(row)));
    if (this.action === "select") return { rows: matching, error: null };
    if (this.action === "update") {
      for (const row of matching) Object.assign(row, this.values[0], { updated_at: this.db.now() });
      return { rows: matching, error: null };
    }
    if (this.action === "delete") {
      this.db.tables[this.table] = table.filter((row) => !matching.includes(row));
      return { rows: matching, error: null };
    }
    const written: Row[] = [];
    for (const values of this.values) {
      const same = this.conflict && table.find((row) => row[this.conflict!.key] === values[this.conflict!.key]);
      if (same) {
        if (this.conflict!.ignore) continue;
        written.push(Object.assign(same, values));
        continue;
      }
      const row = { id: randomUUID(), ...this.db.defaults[this.table], ...values };
      const taken = (this.db.unique[this.table] ?? []).some((key) => table.some((other) => other[key] === (row as Row)[key]));
      if (taken) return { rows: [], error: { message: "duplicate key value", code: "23505" } };
      table.push(row);
      written.push(row);
    }
    return { rows: written, error: null };
  }
}

/** A codes row as the database returns it. */
export const codeRow = (values: Row): Row => ({
  id: "code",
  slug: "test",
  owner_id: "buyer",
  name: null,
  content_type: "url",
  destination: "https://example.com/",
  status: "active",
  paid_at: "2026-12-23T00:00:00.000Z",
  style: null,
  analytics_enabled: true,
  created_at: "2026-12-23T00:00:00.000Z",
  updated_at: "2026-12-23T00:00:00.000Z",
  batch_id: null,
  client_id: null,
  link_host: null,
  past_link_hosts: [],
  ...values,
});
