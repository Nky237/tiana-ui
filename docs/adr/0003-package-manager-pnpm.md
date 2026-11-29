# ADR 0003: pnpm, supply-chain settings and dependency updates

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

Most real-world attacks on JavaScript projects come through dependencies: a hijacked package publishes a malicious version, often with an install script, and anyone who installs it within hours is hit. We also want installs that are identical on every machine and in CI, and code that can't silently depend on a package it never declared ("phantom dependency").

Facts below were checked against each tool's own docs on 2026-11-14.

## Decision

**pnpm 12**, pinned with `"packageManager": "pnpm@12.18.0"` (Vercel and `pnpm/action-setup` read it), with these settings in `pnpm-workspace.yaml`:

| Setting             | Value            | Why                                                                                        |
| ------------------- | ---------------- | ------------------------------------------------------------------------------------------ |
| `minimumReleaseAge` | `10080` (7 days) | Malicious releases are usually detected and pulled within days. pnpm's default is 1 day.   |
| `saveExact`         | `true`           | Exact versions: every upgrade is a reviewed diff.                                          |
| `engineStrict`      | ~~`true`~~ off   | Removed on 2026-11-29: see [Amendment](#amendment-2026-11-29-enginestrict-removed).        |
| `allowBuilds`       | explicit list    | Dependency build scripts are blocked unless reviewed (`strictDepBuilds` is on by default). |

**Dependency updates: Dependabot**, weekly, grouped, with a 7-day `cooldown` matching `minimumReleaseAge`. Security updates bypass the cooldown by design.

**Audit policy in CI:** production dependencies fail on **moderate** or worse; dev-only tools fail on **high** or worse. Dev tools never ship to users, and their fixes sometimes need a major version the tool doesn't support yet. Example at the time of writing: a moderate `minimatch` advisory reachable only through ESLint.

## Alternatives considered

|                                                   | pnpm 12                                   | npm 11                                        | Bun                                                              |
| ------------------------------------------------- | ----------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| Blocks dependency install scripts by default      | Yes (`allowBuilds`)                       | Yes (`allowScripts`, newer npm 11)            | Yes (`trustedDependencies`)                                      |
| Release-age delay                                 | Yes, verified against the lockfile        | Yes, opt-in (`min-release-age`)               | Yes, opt-in (`minimumReleaseAge`)                                |
| Prevents phantom dependencies by default          | **Yes** (strict, non-flat `node_modules`) | No (`hoisted` by default; `linked` is opt-in) | No for single apps (isolated is default only for new workspaces) |
| Runs our code the same way as production          | Yes (Node, like Vercel)                   | Yes                                           | Installs only; we would still run Node on Vercel                 |
| Workspaces for the future admin + shared packages | Mature                                    | Basic                                         | Good                                                             |

npm has closed much of the gap on install scripts and release age. pnpm still wins on **strict dependency isolation by default** and mature workspaces, which we will need when shared packages appear.

- **Yarn (Berry):** strict and fast with Plug'n'Play, but PnP adds friction with some tools, and it offered nothing pnpm doesn't.
- **Renovate instead of Dependabot:** more features, but on a private repo it is a third-party GitHub app with access to our code. Dependabot is built into GitHub and now supports pnpm 12, cooldowns and groups.

## Consequences

- Brand-new releases (including security fixes) wait 7 days. For an urgent fix, add the package to `minimumReleaseAgeExclude` in that PR and explain why.
- `eslint-config-next` brings three plugins that don't yet declare ESLint 10 support. pnpm warns about it on install; the warning is intentionally left visible ([ADR 0006](0006-linting-and-formatting.md)).
- Contributors need pnpm 12 (`npm i -g pnpm@12`, or Corepack on Node versions that still ship it).

## Revisit when

npm makes strict (`linked`) installs the default, or Dependabot stops covering what we need.

## Amendment 2026-11-29: `engineStrict` removed

Dependabot runs `pnpm install` on its own machine, which uses Node 24. With `engineStrict: true`, pnpm refused to install there (`ERR_PNPM_UNSUPPORTED_ENGINE`), so every npm update job failed and we received no package updates, including security fixes. GitHub offers no setting to choose Dependabot's Node version.

`engineStrict` is now off, so pnpm **warns** on the wrong Node version instead of refusing. Node 26 is still enforced where it matters: `engines` in `package.json` (Vercel reads it), and `.nvmrc` (local tools and CI read it). We rejected widening `engines` to allow Node 24, because Vercel would then be allowed to run the live site on 24.

Restore `engineStrict: true` when Dependabot runs Node 26.
