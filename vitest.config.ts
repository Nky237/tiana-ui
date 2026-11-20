import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve the @/ alias from tsconfig.json, so it is defined in one place only.
  resolve: { tsconfigPaths: true },
  test: {
    // Node by default; component tests opt into a DOM environment when they arrive (Phase 5).
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.ts"],
    // The ESLint rule tests start a TypeScript program, which takes a few seconds.
    testTimeout: 30_000,
  },
});
