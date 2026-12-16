import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve the @/ alias from tsconfig.json, so it is defined in one place only.
  resolve: {
    tsconfigPaths: true,
    // `server-only` ships inside Next.js and throws outside a server bundle. Tests run server
    // code directly, so they use its empty variant (what Next itself uses on the server).
    alias: { "server-only": "next/dist/compiled/server-only/empty.js" },
  },
  test: {
    // Node by default; component tests opt into a DOM environment when they arrive (Phase 5).
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.ts"],
    // The ESLint rule tests start a TypeScript program, which takes a few seconds.
    testTimeout: 30_000,
  },
});
