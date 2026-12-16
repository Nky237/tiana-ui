import Link from "next/link";

import { Container } from "@/components/ui/section";
import { Wordmark } from "@/components/wordmark";
import { FOOTER_COLUMNS, SITE } from "@/config/site";

import type { ReactNode } from "react";

/**
 * The footer on every site page: logo and tagline, link columns, and the copyright line.
 * `status` is an optional slot (e.g. the live status badge) passed in by the route layout.
 */
export function SiteFooter({ status }: { status?: ReactNode }) {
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
        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-small text-muted">
            © {new Date().getFullYear()} {SITE.name}
          </p>
          {status}
        </div>
      </Container>
    </footer>
  );
}
