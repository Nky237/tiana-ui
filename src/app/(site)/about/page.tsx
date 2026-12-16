import { CtaBand } from "@/components/sections/marketing-sections";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { ABOUT } from "@/content/about";
import { HOME } from "@/content/home";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({ ...ABOUT.meta, path: "/about" });

/** Initials for the photo placeholder: "Ada Lovelace" → "AL". */
function initials(name: string): string {
  return name
    .replace(/[[\]]/g, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("");
}

export default function AboutPage() {
  return (
    <main id="main" className="flex-1">
      <section aria-labelledby="about-title" className="border-b border-border bg-surface">
        <Container className="py-20">
          <h1 id="about-title" className="text-display text-balance">
            {ABOUT.title}
          </h1>
          <p className="mt-6 max-w-prose text-lg text-muted">{ABOUT.intro}</p>
        </Container>
      </section>

      <Section labelledBy="story-title">
        <SectionHeading id="story-title" title={ABOUT.story.title} />
        <div className="mt-6 flex max-w-prose flex-col gap-4">
          {ABOUT.story.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>

      <Section labelledBy="values-title" className="bg-surface">
        <SectionHeading id="values-title" title={ABOUT.values.title} />
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {ABOUT.values.items.map((value) => (
            <li key={value.title} className="flex">
              <Card variant="muted" className="flex-1 bg-background">
                <CardTitle>{value.title}</CardTitle>
                <CardDescription>{value.text}</CardDescription>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="team-title">
        <SectionHeading id="team-title" title={ABOUT.team.title} />
        <ul className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3">
          {ABOUT.team.members.map((member, index) => (
            // The placeholder names repeat, so the position is part of the key.
            <li key={`${member.name}-${String(index)}`} className="flex flex-col gap-3">
              {/* Swap for next/image with a real photo and meaningful alt text. */}
              <div
                aria-hidden="true"
                className="flex aspect-square items-center justify-center rounded-card bg-primary-subtle text-h2 text-primary"
              >
                {initials(member.name)}
              </div>
              <div>
                <h3 className="font-semibold">{member.name}</h3>
                <p className="text-muted">{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand {...HOME.cta} />
    </main>
  );
}
