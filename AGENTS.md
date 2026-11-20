<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Working on Tiana

Tiana is a starter for **public-facing** websites. Security, accessibility and performance come before features. This file stays short on purpose: the reasons live in [README.md](README.md) and [docs/adr/](docs/adr/).

## Loop for every change

1. **Plan**: say what you will change and why. Check `docs/adr/` first; don't silently reverse a decision.
2. **Reuse**: look for an existing helper, component or platform API before writing a new one.
3. **Change**: small, readable, one concern at a time.
4. **Verify**: run `pnpm check`. It must pass with zero warnings.
5. **Record**: a new dependency or decision means a README "Why we chose this" row and an ADR.

## Hard rules (enforced by lint, types or tests)

- The browser never talks to a backend. External calls go through server-only services and the HTTP client.
- Never read `process.env` outside `src/config/`.
- No `dangerouslySetInnerHTML`, no `enum`, no `React.FC`, no barrel files, no default exports outside Next.js special files.
- Imports only point down the layers: `app → features → services → lib`. See the `tiana/layers/*` blocks in `eslint.config.mjs`.
- Never commit with `--no-verify` and never force-push.
- Versions are exact and must be at least 7 days old (`pnpm-workspace.yaml`).
