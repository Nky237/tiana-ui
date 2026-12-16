import { Accessibility, Quote, ShieldCheck, Zap, type LucideIcon } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container, Section, SectionHeading } from "@/components/ui/section";

import type { Route } from "next";

/**
 * The sections a marketing page is built from. Each takes its words as props (from
 * src/content/), so the same section serves every site. Every section has a real heading, and
 * headings go in order (h1 in the hero, h2 per section, h3 inside), so screen-reader users can
 * jump through the page.
 */

type Action = { label: string; href: Route };

export function Hero({
  eyebrow,
  title,
  intro,
  primaryCta,
  secondaryCta,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  primaryCta: Action;
  secondaryCta: Action;
}) {
  return (
    <section aria-labelledby="hero-title" className="border-b border-border bg-surface">
      <Container className="py-20 md:py-28">
        <p className="text-label text-primary">{eyebrow}</p>
        <h1 id="hero-title" className="mt-4 max-w-4xl text-display text-balance">
          {title}
        </h1>
        <p className="mt-6 max-w-prose text-lg text-muted">{intro}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={primaryCta.href} size="lg">
            {primaryCta.label}
          </ButtonLink>
          <ButtonLink href={secondaryCta.href} size="lg" variant="outline">
            {secondaryCta.label}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}

/** Icon names the content files may use. Add one here to use it in content. */
const ICONS: Record<string, LucideIcon> = {
  zap: Zap,
  accessibility: Accessibility,
  shield: ShieldCheck,
};

export function FeatureGrid({
  title,
  intro,
  items,
}: {
  title: string;
  intro?: string;
  items: readonly { icon: string; title: string; text: string }[];
}) {
  return (
    <Section labelledBy="features-title">
      <SectionHeading id="features-title" title={title} {...(intro ? { intro } : {})} />
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {items.map((item) => {
          const Icon = ICONS[item.icon] ?? Zap;
          return (
            <li key={item.title} className="flex">
              <Card className="flex-1">
                <Icon aria-hidden="true" className="size-7 text-primary" strokeWidth={1.75} />
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.text}</CardDescription>
              </Card>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function Steps({
  title,
  items,
}: {
  title: string;
  items: readonly { title: string; text: string }[];
}) {
  return (
    <Section labelledBy="steps-title" className="bg-surface">
      <SectionHeading id="steps-title" title={title} />
      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.title} className="flex flex-col gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
            >
              {index + 1}
            </span>
            <h3 className="text-h3">{item.title}</h3>
            <p className="text-muted">{item.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Testimonial({ quote, name, role }: { quote: string; name: string; role: string }) {
  return (
    <Section labelledBy="testimonial-title">
      <h2 id="testimonial-title" className="sr-only">
        What customers say
      </h2>
      <figure className="mx-auto max-w-3xl text-center">
        <Quote aria-hidden="true" className="mx-auto size-10 text-primary" strokeWidth={1.5} />
        <blockquote className="mt-6 text-h3 text-balance">{quote}</blockquote>
        <figcaption className="mt-6 text-muted">
          <span className="font-semibold text-foreground">{name}</span>, {role}
        </figcaption>
      </figure>
    </Section>
  );
}

export function Faq({
  title,
  items,
}: {
  title: string;
  items: readonly { question: string; answer: string }[];
}) {
  return (
    <Section labelledBy="faq-title" className="bg-surface">
      <SectionHeading id="faq-title" title={title} />
      <Accordion type="single" collapsible className="mt-8 max-w-3xl">
        {items.map((item) => (
          <AccordionItem key={item.question} value={item.question}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}

export function CtaBand({ title, text, action }: { title: string; text: string; action: Action }) {
  return (
    <Section labelledBy="cta-title">
      <div className="flex flex-col items-start gap-6 rounded-card bg-primary-subtle p-8 md:flex-row md:items-center md:justify-between md:p-12">
        <div>
          <h2 id="cta-title" className="text-h2">
            {title}
          </h2>
          <p className="mt-3 max-w-prose text-muted">{text}</p>
        </div>
        <ButtonLink href={action.href} size="lg" className="shrink-0">
          {action.label}
        </ButtonLink>
      </div>
    </Section>
  );
}
