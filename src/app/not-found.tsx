import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found" };

/** Shown for any address that doesn't exist (Next.js answers with status 404). */
export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 items-center">
      <Container className="py-24">
        <p className="text-label text-primary">404</p>
        <h1 className="mt-3 text-display">We can&apos;t find that page</h1>
        <p className="mt-4 max-w-prose text-lg text-muted">
          It may have moved, or the address may have a typo.
        </p>
        <ButtonLink href="/" size="lg" className="mt-8">
          Go to the home page
        </ButtonLink>
      </Container>
    </main>
  );
}
