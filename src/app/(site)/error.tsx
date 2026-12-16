"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

/**
 * Shown when a page fails to render. Never shows the error itself (it may hold internals); the
 * digest is a short ID that matches the full error in the server logs, for support.
 */
export default function SiteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  /** Fetches and renders the page again. */
  retry: () => void;
}) {
  return (
    <main id="main" className="flex flex-1 items-center">
      <Container className="py-24">
        <h1 className="text-display">Something went wrong</h1>
        <p className="mt-4 max-w-prose text-lg text-muted">
          This page didn&apos;t load properly. Please try again in a moment.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={retry}>
            Try again
          </Button>
          <ButtonLink href="/" size="lg" variant="outline">
            Go to the home page
          </ButtonLink>
        </div>
        {error.digest ? (
          <p className="mt-6 text-small text-muted">
            Error reference: <span className="font-mono">{error.digest}</span>
          </p>
        ) : null}
      </Container>
    </main>
  );
}
