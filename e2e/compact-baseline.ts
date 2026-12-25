import { execFile, spawn, type ChildProcess } from "node:child_process";
import { mkdir, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
/** Exact main commit from which the C-23 branch started, not a reconstruction of its UI. */
export const BASE_COMMIT = "80f2c567496917ee77bdd0288828cb9450fe1233";
export const BASE_URL = "http://localhost:3001";

/**
 * Render the actual before version against the same local-only fixtures and fake
 * services. CI checks out shallowly, so fetch the pinned commit if necessary.
 * The lockfile is identical: reuse pnpm's local store. Never run this on production.
 */
export async function startCompactBaseline(): Promise<ChildProcess> {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
  if (!["localhost", "127.0.0.1"].includes(url.hostname) ||
      process.env.STRIPE_API_BASE !== "http://localhost:12111") {
    throw new Error("C-23 screenshot comparison requires local Supabase and fake Stripe");
  }
  const cwd = join(tmpdir(), `ltqr-c23-${BASE_COMMIT}-${process.env.GITHUB_RUN_ID ?? process.cwd().replace(/[^a-zA-Z0-9]/g, "-")}`);
  await mkdir(cwd, { recursive: true });
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: "1",
    CUSTOM_DOMAINS_TARGET: "customers.ltqr.net",
    SITE_URL: "http://localhost:3000",
  };
  // Both Playwright projects use the same build. Rebuild if it did not finish.
  const ready = await access(join(cwd, ".next", "BUILD_ID")).then(() => true, () => false);
  if (!ready) {
    try { await exec("git", ["cat-file", "-e", `${BASE_COMMIT}^{commit}`]); }
    catch { await exec("git", ["fetch", "--depth=1", "origin", BASE_COMMIT]); }
    const archive = join(cwd, "main.tar");
    await exec("git", ["archive", "--format=tar", "-o", archive, BASE_COMMIT]);
    await exec("tar", ["-xf", archive, "-C", cwd]);
    await exec("pnpm", ["install", "--frozen-lockfile", "--offline"], { cwd, env, maxBuffer: 8 * 1024 * 1024, timeout: 120_000 });
    await exec("pnpm", ["build"], { cwd, env, maxBuffer: 16 * 1024 * 1024, timeout: 240_000 });
  }
  const child = spawn("node", ["node_modules/next/dist/bin/next", "start", "--port", "3001"], {
    cwd,
    env: {
      ...env,
      NODE_OPTIONS: [env.NODE_OPTIONS, "--import=./e2e/fake-resend.mjs"].filter(Boolean).join(" "),
      RESEND_API_KEY: "re_e2e_fake",
      CUSTOM_DOMAINS_TEST_BASE: "http://localhost:12113",
      CLOUDFLARE_API_BASE: "http://localhost:12113/client/v4",
      CLOUDFLARE_API_TOKEN: "e2e-token",
      CLOUDFLARE_ACCOUNT_ID: "e2e",
      R2_ENDPOINT: "http://localhost:12112",
      R2_BUCKET: "e2e-files",
    },
    stdio: "ignore",
  });
  for (let attempt = 0; attempt < 60; attempt++) {
    if (child.exitCode !== null) throw new Error("Baseline server exited before starting");
    if (await fetch(BASE_URL).then(res => res.ok, () => false)) return child;
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  child.kill();
  throw new Error("Baseline server failed to start");
}
