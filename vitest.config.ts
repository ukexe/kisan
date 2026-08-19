import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    pool: "threads",
    include: ["packages/**/*.test.ts", "apps/**/*.test.ts", "tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["packages/*/src/**/*.ts", "apps/api/src/**/*.ts"],
      exclude: ["apps/api/src/index.ts", "packages/db-schema/src/index.ts"],
    },
    testTimeout: 15_000,
  },
});
