import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { SITE } from "@/config/site";

// Placeholder home page. Phase 7 replaces it with real sections and copy.
export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Container className="py-24">
        <h1 className="text-display text-balance">{SITE.name}</h1>
        <p className="mt-6 max-w-prose text-muted">{SITE.tagline}</p>
        <ButtonLink href="/style-guide" className="mt-8">
          See the style guide
        </ButtonLink>
      </Container>
    </main>
  );
}
