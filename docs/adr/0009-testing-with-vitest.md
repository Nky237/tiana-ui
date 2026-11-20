# ADR 0009: Vitest for unit and component tests

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

We need fast unit tests for pure logic (config, HTTP client, error mapping) and component tests later, plus end-to-end and accessibility tests in a real browser.

## Decision

- **Vitest 5** for unit and component tests. It resolves the `@/` alias from `tsconfig.json` (Vite's built-in `resolve.tsconfigPaths`), so the alias is defined once.
- Tests live **next to the code** (`*.test.ts`); tool-level tests live in `tests/`.
- Environment is **Node** by default. Component tests add a DOM environment when the first components arrive (Phase 5).
- **Playwright + axe** for end-to-end and accessibility in a real browser (added when pages exist). jsdom can't compute colour contrast, so contrast is checked there.
- **No MSW for the HTTP client:** the client receives `fetch` as a parameter, so tests pass a fake. Fewer dependencies, same coverage.
- **Coverage thresholds will measure real code.** No excluding whole folders to reach a number (a pattern seen in one reference repo).

## Alternatives considered

- **Jest:** slower, needs extra transforms for TypeScript and ESM.
- **Vitest Browser Mode for component tests:** more realistic, but slower and heavier. Playwright already covers real-browser checks.
- **`vitest-axe`:** last published January 2025. A small helper around `axe-core` does the same.

## Consequences

Two test runners (Vitest and Playwright), each doing what it is best at.

## Revisit when

Vitest Browser Mode becomes the recommended default for component tests.
