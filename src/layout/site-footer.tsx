import Link from "next/link";

import { Container } from "@/components/ui/section";
import { Wordmark } from "@/components/wordmark";
import { FOOTER_COLUMNS, SITE } from "@/config/site";

/** The footer on every site page: logo and tagline, link columns, and the copyright line. */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-xs text-muted">{SITE.tagline}</p>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-label text-muted">{column.title}</h2>
              <ul className="mt-2 flex flex-col">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 text-small text-muted">
          © {new Date().getFullYear()} {SITE.name}
        </p>
      </Container>
    </footer>
  );
}
