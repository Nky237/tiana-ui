import {
  CtaBand,
  Faq,
  FeatureGrid,
  Hero,
  Steps,
  Testimonial,
} from "@/components/sections/marketing-sections";
import { HOME } from "@/content/home";

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero {...HOME.hero} />
      <FeatureGrid {...HOME.features} />
      <Steps {...HOME.steps} />
      <Testimonial {...HOME.testimonial} />
      <Faq {...HOME.faq} />
      <CtaBand {...HOME.cta} />
    </main>
  );
}
