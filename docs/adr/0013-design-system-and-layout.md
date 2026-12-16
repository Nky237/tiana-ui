# ADR 0013: Design system, theming and layout

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

Every site built on Tiana needs the same foundations (tokens, accessible components, a header and footer, light and dark themes) but its own look. Escalyn proved a set of components on these tools; Tiana keeps the structure and drops the brand.

## Decision

- **Tailwind v4 tokens in `src/app/globals.css`** are the only place colours, type, radius, shadow and motion are defined. Tailwind's default palette is switched off, so every colour is a named token (`bg-primary`, `text-muted`). A new site restyles by editing this file. The placeholder palette is neutral slate with a blue accent; text pairs meet WCAG AA.
- **Light and dark from one set of tokens** with CSS `light-dark()`. With no choice saved, the site follows the device setting. A visitor's choice is saved in a `theme` cookie, and the server writes it onto `<html data-theme>`. Pages already render per request (ADR 0007), so this costs nothing, and there is **no inline theme script**: no flash, no `dangerouslySetInnerHTML`, nothing extra for the CSP.
- **Components** in `src/components/` (shadcn-style, copied in, owned by us), on **Radix** for behaviour that is hard to get right: Dialog and Sheet (focus trap, Escape, focus return), Select (keyboard, typeahead). Variants with `class-variance-authority`; classes merged with `clsx` + `tailwind-merge` (`cn`). Icons from `lucide-react`.
- **Form primitives** (`FieldWrapper`, `describedBy`) wire label, hint and error to the control for screen readers. React Hook Form fields arrive with the first form (Phase 7).
- **Layout:** a `(site)` route group with a sticky header (links, theme switch, a menu sheet below 1024px) and a footer, driven by `src/config/site.ts`. A skip link comes first on every page; every control is at least 44px tall; focus is always visible.
- **Font:** Inter via `next/font`, downloaded at build time and served from our domain: no third-party request (privacy, CSP `font-src 'self'`).
- **A style guide page** (`/style-guide`, `noindex`) shows every token and component in the current theme.

## Alternatives considered

- **`next-themes`:** a dependency that injects an inline script; our cookie approach needs neither.
- **Base UI instead of Radix:** newer, but Escalyn's components are proven on Radix and Radix's single `radix-ui` package is well maintained.
- **A component library (MUI, Chakra, antd):** heavier, harder to restyle, and CSS-in-JS conflicts with a strict CSP.

## Consequences

- Eight packages (postcss is required by the Tailwind plugin): `tailwindcss`, `@tailwindcss/postcss`, `postcss`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react` (exact versions, at least 7 days old).
- `light-dark()` needs a 2024 browser (Chrome 123, Safari 17.5, Firefox 120). Older browsers get the light theme.
- Components are ours to maintain; updating means comparing with upstream shadcn by hand.
