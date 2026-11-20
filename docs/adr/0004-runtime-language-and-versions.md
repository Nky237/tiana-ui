# ADR 0004: Runtime, language and version policy

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

We want the newest _stable_ platform without being the first to hit new bugs, and type checking strict enough that whole classes of bugs can't compile.

## Decision

| Area           | Choice                              | Why                                                                                                                                          |
| -------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js        | **26 LTS** (`.nvmrc`, `engines`)    | Active LTS since Oct 2026; Vercel's default runtime since Oct 29, 2026.                                                                      |
| React          | **19.3**                            | Ships with Next.js 16.4; adds stable View Transitions and Trusted Types integration (evaluated for the CSP in Phase 4).                      |
| TypeScript     | **6.0.3**, not 7                    | TypeScript 7 (the Go port) is out, but typescript-eslint supports only `>=4.8.4 <6.1.0`, and type-aware lint is one of our main safety nets. |
| React Compiler | **On** (`reactCompiler: true`)      | Automatic memoisation; no hand-written `useMemo`/`useCallback` unless profiling proves a need.                                               |
| Typed routes   | **On** (`typedRoutes: true`)        | A renamed page breaks the build instead of leaving dead links.                                                                               |
| Versions       | **Exact pins**, at least 7 days old | See [ADR 0003](0003-package-manager-pnpm.md). This is why some packages are one patch behind the newest release.                             |

**`tsconfig.json`**: `strict`, plus the checks strict leaves off:

- `noUncheckedIndexedAccess`: `array[i]` and `record[key]` may be `undefined`, so handle it.
- `exactOptionalPropertyTypes`: "optional" and "explicitly `undefined`" are different.
- `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`.
- `verbatimModuleSyntax`: type-only imports say `import type`, so they are always erased from bundles.
- `types: ["node"]`: only Node's globals are ambient; everything else is imported explicitly.
- `allowJs: true` is set by Next.js itself (it re-adds it if removed); no `.js` source files are used.

## Alternatives considered

- **TypeScript 7 with oxlint** (as in Kiranism's dashboard starter): much faster, but we would lose typescript-eslint's type-aware rules, React Compiler-aware hook rules and jsx-a11y strict.
- **TypeScript 7 as a second, non-blocking checker:** the TS 7 announcement recommends npm aliases, and both packages provide a `tsc` binary. Not worth the complexity at this project size.
- **Node 24 LTS:** still supported, but 26 is now Vercel's default and the newer LTS.
- **React 19.2:** what the original brief named, but Next.js 16.4 ships with 19.3.

## Consequences

- Strict flags mean more explicit code (handling `undefined`), in exchange for fewer runtime surprises.
- Contributors need Node 26 (`nvm install` reads `.nvmrc`).

## Revisit when

typescript-eslint supports TypeScript 7.
