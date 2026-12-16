import { cn } from "@/lib/utils";

import type { ReactNode } from "react";

type SectionProps = {
  /** Anchor for in-page links, e.g. "pricing". */
  id?: string;
  /** id of the section's heading, so screen readers announce the section by its title. */
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/** One page section: 64px padding on mobile, 96px on desktop, 1200px content width. */
export function Section({ id, labelledBy, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-16 md:py-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

/** Centres content at the site width, with side padding that grows on larger screens. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("mx-auto w-full max-w-content px-4 md:px-6", className)}>{children}</div>
  );
}

type SectionHeadingProps = {
  id: string;
  title: string;
  intro?: string;
  className?: string;
};

/** The h2 and optional intro line that open a section. */
export function SectionHeading({ id, title, intro, className }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <h2 id={id} className="text-h2 text-balance">
        {title}
      </h2>
      {intro ? <p className="mt-4 max-w-prose text-muted">{intro}</p> : null}
    </div>
  );
}
