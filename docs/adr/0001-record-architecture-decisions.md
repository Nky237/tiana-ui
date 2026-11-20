# ADR 0001: Record every significant decision

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

Tiana is the foundation for every public-facing site we build, and later for an admin boilerplate. Code shows _what_ we did; without a record, nobody can tell _why_. Months later a reasonable-looking "cleanup" can undo a security or accessibility decision. Three of the four reference repos we reviewed had agent docs or READMEs that had drifted from the code ([research](../research/reference-repos.md)).

## Decision

- Every significant decision gets an ADR in `docs/adr/`, numbered, using this template: **Context, Decision, Alternatives considered, Consequences, Revisit when**.
- Every decision also gets one row in the README **"Why we chose this"** table: the choice, the alternatives, a one-or-two-line reason and a link to the ADR.
- The ADR and the README row change in the same pull request as the code. `AGENTS.md` makes this a step of every change.
- ADRs are not rewritten after acceptance. A changed decision gets a new ADR that supersedes the old one, and the old one is marked **Superseded by ADR NNNN**.

## Alternatives considered

- **README only:** too long to stay readable once there are dozens of decisions.
- **Wiki or external docs:** they drift from the code because they don't change in the same PR.

## Consequences

- A small amount of writing per decision.
- The README stays scannable; the detail is one click away.

## Revisit when

The ADR count makes the README table hard to scan (then group the table by area).
