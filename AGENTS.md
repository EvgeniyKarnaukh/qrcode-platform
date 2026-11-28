<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project rules

- Read `modules/README.md` and `docs/adr/` before changing structure.
- Import other modules only through `@/modules/<name>` or `@/modules/<name>/server`. Inside a module use relative imports with the `.ts` extension.
- Never weaken the rule in `docs/adr/0003-paid-code-never-stops.md` without the founder's explicit approval.
- Run `pnpm check` before opening a PR.
- Package manager is pnpm; do not add `package-lock.json`.
