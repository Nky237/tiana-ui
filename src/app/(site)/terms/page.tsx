import { LegalPage } from "@/components/sections/legal-page";
import { TERMS } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  title: TERMS.title,
  description: TERMS.description,
  path: "/terms",
});

export default function TermsPage() {
  return <LegalPage content={TERMS} />;
}
