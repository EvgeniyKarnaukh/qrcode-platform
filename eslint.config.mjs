import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Module boundaries (docs/adr/0001-modular-architecture.md):
 * code outside a module may import only `@/modules/<name>` or `@/modules/<name>/server`.
 */
const publicApiOnly = [
  {
    regex: "^@/modules/[^/]+/(?!server$).+",
    message: "Import a module through its public API: @/modules/<name> or @/modules/<name>/server.",
  },
  {
    regex: "^(\\.\\./)+(modules/)?[^/.]+/(domain|server|ui)/",
    message: "Do not reach into another module's internals. Use @/modules/<name>.",
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx,mts}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: publicApiOnly }],
    },
  },
  {
    // Inside a module, folders are one level deep: climbing two levels means leaving the module.
    files: ["modules/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...publicApiOnly,
            {
              regex: "^(\\.\\./){2,}",
              message: "Relative import leaves this module. Use @/modules/<name> instead.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "workers/**/.wrangler/**",
  ]),
]);

export default eslintConfig;
