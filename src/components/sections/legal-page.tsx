import { Container } from "@/components/ui/section";
import type { LegalPage as LegalPageContent } from "@/content/legal";

/**
 * A long legal document: title, date, a table of contents linking to each section, and the
 * text at a comfortable reading width.
 */
export function LegalPage({ content }: { content: LegalPageContent }) {
  return (
    <main id="main" className="flex-1">
      <Container className="py-16 md:py-24">
        <h1 className="text-display">{content.title}</h1>
        <p className="mt-3 text-muted">Last updated: {content.updated}</p>
        <p className="mt-6 max-w-prose text-lg">{content.intro}</p>

        <nav
          aria-labelledby="contents-title"
          className="mt-10 max-w-prose rounded-card border border-border bg-surface p-6"
        >
          <h2 id="contents-title" className="text-label text-muted">
            Contents
          </h2>
          <ol className="mt-3 flex list-decimal flex-col gap-1 pl-5">
            {content.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="underline underline-offset-4 hover:text-primary"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 flex max-w-prose flex-col gap-10">
          {content.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`} className="text-h3">
                {section.title}
              </h2>
              <div className="mt-3 flex flex-col gap-3">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </main>
  );
}
