import { Mail, MapPin, Clock } from "lucide-react";

import { Container } from "@/components/ui/section";
import { CONTACT } from "@/content/contact";
import { ContactForm } from "@/features/contact/contact-form";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({ ...CONTACT.meta, path: "/contact" });

export default function ContactPage() {
  const { details } = CONTACT;
  return (
    <main id="main" className="flex-1">
      <Container className="py-16 md:py-24">
        <h1 className="text-display">{CONTACT.title}</h1>
        <p className="mt-4 max-w-prose text-lg text-muted">{CONTACT.intro}</p>

        <div className="mt-12 grid gap-12 lg:grid-cols-[2fr_1fr]">
          <ContactForm />

          <aside aria-labelledby="contact-details-title" className="flex flex-col gap-5">
            <h2 id="contact-details-title" className="text-h3">
              {details.title}
            </h2>
            <p className="flex items-start gap-3">
              <Mail aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
              <a
                href={`mailto:${details.email}`}
                className="font-semibold underline underline-offset-4"
              >
                {details.email}
              </a>
            </p>
            <p className="flex items-start gap-3">
              <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
              <span>{details.address}</span>
            </p>
            <p className="flex items-start gap-3">
              <Clock aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
              <span>{details.hours}</span>
            </p>
          </aside>
        </div>
      </Container>
    </main>
  );
}
