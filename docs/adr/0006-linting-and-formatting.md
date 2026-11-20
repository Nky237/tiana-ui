# ADR 0006: Linting, formatting and commit hygiene

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

Rules that only live in documents get broken. We want the important rules (accessibility, security, layer boundaries, "config in one place") to be **enforced by tools**, with proof that the tools actually fire.

## Decision

### ESLint 10 (flat config, `eslint.config.mjs`)

- **Baselines:** `@eslint/js` recommended, `eslint-config-next/core-web-vitals` (React, hooks including React Compiler rules, Next.js rules), typescript-eslint `strictTypeChecked` + `stylisticTypeChecked`.
- **Accessibility:** `eslint-config-next` enables only 6 jsx-a11y rules, as warnings. We add jsx-a11y's full **strict** set.
- **Security, with built-in rules only:** `react/no-danger` bans `dangerouslySetInnerHTML`; `no-eval`, `no-new-func` and `no-script-url` stop strings being run as code; typescript-eslint strict adds `no-implied-eval`. The real security controls (BFF, `server-only`, CSP, validation) live in code and config, not in lint.
- **Project rules:** no `process.env` outside `src/config/`; no `enum`; no `React.FC`; function-declaration components; named exports except Next.js special files; no nested ternaries; no `console.log`; ordered imports; `no-deprecated` (catches deprecated APIs the day a dependency deprecates them, an idea from Kiranism's starter).
- **Layer boundaries:** core `no-restricted-imports` per folder, so no extra plugin: `app → features → services → lib`; components never import services or the HTTP client; no barrel or parent-relative imports.
- **Warnings are blocking:** every script, hook and CI step uses `--max-warnings=0`, so severity is decided once rather than rule by rule.
- **Proof:** `tests/tooling/eslint-guards.test.ts` lints small bad and good snippets and asserts each guard fires or stays quiet.
- **Config is `.mjs`, not `.ts`:** a TypeScript config needs `jiti` or an experimental Node flag; not worth a dependency.

**Known peer warning:** `eslint-config-next` 16.4 officially supports ESLint 10, but three of its bundled plugins (`eslint-plugin-react`, `eslint-plugin-import`, `eslint-plugin-jsx-a11y`) still declare ESLint ≤ 9 as their peer. pnpm warns about this on install. We leave the warning visible instead of silencing it (pnpm 12 deprecates `peerDependencyRules`), and the guard tests prove the rules work. Tracked upstream in jsx-eslint/eslint-plugin-jsx-a11y#1075.

### Prettier

Formatting only, defaults except `printWidth: 100`. ESLint never formats.

### Git hooks (Husky + lint-staged + commitlint)

- **pre-commit:** ESLint `--fix` and Prettier on staged files, then a project-wide typecheck (a type error can come from a change in another file).
- **commit-msg:** Conventional Commits via commitlint. No interactive prompt, so every Git client and agent works.
- Hooks are a convenience; **CI is the real gate** and runs everything again.

## Alternatives considered

- **Biome or oxlint + oxfmt:** much faster, but no equivalent yet for type-aware typescript-eslint rules, React Compiler hook rules and jsx-a11y strict together.
- **`eslint-plugin-security`:** tried and removed. Most of its rules target Node backend code (`fs`, `child_process`); its most noisy rule (`detect-object-injection`) had to be switched off; and its useful checks for us are covered by built-in rules above. One fewer dependency, no lost protection.
- **eslint-plugin-boundaries:** richer boundary rules, but core `no-restricted-imports` covers our needs without a dependency.
- **Forks such as `eslint-plugin-jsx-a11y-x`:** declare ESLint 10 support, but are young (0.x) with a small maintainer base. Not worth the risk.
- **Typecheck in pre-push instead of pre-commit:** move it if commits get slow; at this size `tsc` takes about a second.

## Consequences

- Stricter than most projects: some code needs rewriting to pass. That is the point.
- The peer warning stays until the three plugins publish ESLint 10 support.

## Revisit when

The upstream plugins support ESLint 10 (remove the note), or Biome/oxlint cover the rules above.
