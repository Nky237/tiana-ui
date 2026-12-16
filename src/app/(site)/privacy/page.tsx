import { LegalPage } from "@/components/sections/legal-page";
import { PRIVACY } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  title: PRIVACY.title,
  description: PRIVACY.description,
  path: "/privacy",
});

export default function PrivacyPage() {
  return <LegalPage content={PRIVACY} />;
}
