"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Wordmark } from "@/components/wordmark";
import { NAV_CTA, NAV_LINKS } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * The header on every site page: logo, main links (a menu sheet below 1024px) and the theme
 * switch. Sticky, so it stays reachable; the current page's link is marked for screen readers.
 */
export function SiteHeader() {
  const pathname = usePathname();
  // The sheet is closed when a link is chosen, rather than wrapping each Link in SheetClose
  // (Radix's asChild around a Next.js Link re-renders forever; see Button).
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Wordmark />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={link.href === pathname ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-control px-3 font-medium underline-offset-8 hover:text-primary",
                    link.href === pathname ? "text-primary underline decoration-2" : "text-muted",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <ButtonLink href={NAV_CTA.href} className="ml-2 hidden lg:inline-flex">
            {NAV_CTA.label}
          </ButtonLink>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu aria-hidden="true" strokeWidth={1.75} />
              </Button>
            </SheetTrigger>
            <SheetContent
              aria-describedby={undefined}
              closeLabel="Close menu"
              className="px-6 pt-5 pb-8"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Wordmark className="self-start" />
              <nav aria-label="Main" className="mt-8">
                <ul className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={link.href === pathname ? "page" : undefined}
                        onClick={() => {
                          setMenuOpen(false);
                        }}
                        className="flex min-h-12 items-center rounded-control px-2 text-h3 hover:bg-surface"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <ButtonLink
                href={NAV_CTA.href}
                size="lg"
                className="mt-auto"
                onClick={() => {
                  setMenuOpen(false);
                }}
              >
                {NAV_CTA.label}
              </ButtonLink>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
