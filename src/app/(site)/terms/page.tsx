import { LegalPage } from "@/components/sections/legal-page";
import { TERMS } from "@/content/legal";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return <LegalPage content={TERMS} />;
}
