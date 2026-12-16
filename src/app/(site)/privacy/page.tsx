import { LegalPage } from "@/components/sections/legal-page";
import { PRIVACY } from "@/content/legal";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return <LegalPage content={PRIVACY} />;
}
