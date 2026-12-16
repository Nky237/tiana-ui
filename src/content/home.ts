/**
 * Home page copy. Sample text: rewrite it for each site. Facts that must be real use
 * placeholders in square brackets, which fail a production build until filled in.
 */

export const HOME = {
  // The home page title is the site name and tagline (src/config/site.ts).
  meta: {
    description:
      "One or two sentences for search results and link previews: who it's for and what they get.",
  },

  hero: {
    eyebrow: "Built for speed, accessibility and security",
    title: "A clear promise in a single, confident line",
    intro:
      "One or two sentences that say who this is for, what they get, and why it matters to them.",
    primaryCta: { label: "Get in touch", href: "/contact" },
    secondaryCta: { label: "Learn more", href: "/about" },
  },

  features: {
    title: "Why people choose us",
    intro: "Three to six short reasons, each with one clear benefit.",
    items: [
      {
        icon: "zap",
        title: "Fast everywhere",
        text: "Pages load quickly on slow phones and busy networks, so nobody waits.",
      },
      {
        icon: "accessibility",
        title: "Usable by everyone",
        text: "Keyboard, screen reader and zoom friendly, meeting WCAG 2.2 AA.",
      },
      {
        icon: "shield",
        title: "Secure by default",
        text: "Strict security headers, no secrets in the browser, and checked inputs.",
      },
    ],
  },

  steps: {
    title: "How it works",
    items: [
      { title: "Tell us what you need", text: "A short message is enough to get started." },
      { title: "We plan it together", text: "You get a clear plan, timeline and price." },
      { title: "You launch with confidence", text: "We ship, measure and keep improving." },
    ],
  },

  testimonial: {
    quote:
      "A short, specific quote from a real customer about the result they got. Real names only.",
    name: "[CUSTOMER NAME]",
    role: "[CUSTOMER ROLE, COMPANY]",
  },

  faq: {
    title: "Frequently asked questions",
    items: [
      {
        question: "How long does it take?",
        answer: "Most projects take four to eight weeks, depending on size.",
      },
      {
        question: "Can I update the content myself?",
        answer: "Yes. All the words live in simple content files, separate from the design.",
      },
      {
        question: "Is it accessible?",
        answer: "Yes. Every page is built and tested to meet WCAG 2.2 level AA.",
      },
    ],
  },

  cta: {
    title: "Ready to talk?",
    text: "Tell us a little about your project and we'll reply within two working days.",
    action: { label: "Contact us", href: "/contact" },
  },
} as const;
