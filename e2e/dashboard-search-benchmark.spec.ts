import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("dashboard search RPC stays below 300ms with 500 codes and isolates account labels", () => {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error("local Supabase required");
  // The local Supabase CLI starts this DB container (project_id in supabase/config.toml).
  const sql = readFileSync("e2e/dashboard-search-benchmark.sql", "utf8");
  const plan = execFileSync("docker", [
    "exec", "-i", "supabase_db_qrcode-platform", "psql", "-X", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1",
  ], { input: sql, encoding: "utf8" });
  console.log(plan);
  const times = [...plan.matchAll(/Execution Time: ([\d.]+) ms/g)].map((match) => Number(match[1]));
  expect(times).toHaveLength(2);
  for (const ms of times) expect(ms).toBeLessThan(300);
});
