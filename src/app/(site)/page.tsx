import {
  CtaBand,
  Faq,
  FeatureGrid,
  Hero,
  Steps,
  Testimonial,
} from "@/components/sections/marketing-sections";
import { env } from "@/config/env";
import { HOME } from "@/content/home";
import { jsonLdText, pageMetadata, siteJsonLd } from "@/lib/seo";

import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({ ...HOME.meta, path: "/" });

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      {/* Structured data for search engines; not run as code, so the CSP doesn't apply. */}
      <script type="application/ld+json">{jsonLdText(siteJsonLd(env.SITE_URL))}</script>
      <Hero {...HOME.hero} />
      <FeatureGrid {...HOME.features} />
      <Steps {...HOME.steps} />
      <Testimonial {...HOME.testimonial} />
      <Faq {...HOME.faq} />
      <CtaBand {...HOME.cta} />
    </main>
  );
}
