/**
 * Privacy policy and terms of use: STARTING TEMPLATES, not legal advice. Have a lawyer review
 * them for each site and country (in Nigeria, the NDPA 2023; in the UK and EU, the GDPR).
 * Placeholders in square brackets fail a production build until filled in.
 */

export type LegalSection = { id: string; title: string; paragraphs: readonly string[] };
export type LegalPage = {
  title: string;
  /** For search results and link previews. */
  description: string;
  updated: string;
  intro: string;
  sections: readonly LegalSection[];
};

export const PRIVACY: LegalPage = {
  title: "Privacy policy",
  description: "What personal information we collect through this website, why, and your rights.",
  updated: "[EFFECTIVE DATE]",
  intro:
    "This policy explains what personal information [COMPANY NAME] collects through this website, why, and the choices you have.",
  sections: [
    {
      id: "what-we-collect",
      title: "What we collect",
      paragraphs: [
        "When you send a message through the contact form, we collect your name, email address, the topic you chose and your message.",
        "Like most websites, our servers record technical details of each request, such as the time and your IP address, to keep the site secure and working. We keep these logs for no longer than [LOG RETENTION PERIOD].",
        "We do not use advertising or tracking cookies. We set one cookie only if you choose a light or dark theme, to remember your choice.",
      ],
    },
    {
      id: "how-we-use-it",
      title: "How we use it",
      paragraphs: [
        "We use your contact details only to reply to your message. Our lawful basis is your consent, which you give by ticking the box on the form.",
        "We never sell your information.",
      ],
    },
    {
      id: "sharing",
      title: "Who we share it with",
      paragraphs: [
        "We share information only with service providers who help us run this website, such as our hosting provider, under contracts that require them to protect it: [LIST OF PROCESSORS].",
      ],
    },
    {
      id: "your-rights",
      title: "Your rights",
      paragraphs: [
        "You can ask to see, correct or delete the information we hold about you, or withdraw your consent at any time, by emailing [CONTACT EMAIL]. We reply within [RESPONSE TIME].",
        "If you are not satisfied with our reply, you can complain to [DATA PROTECTION AUTHORITY].",
      ],
    },
    {
      id: "contact",
      title: "Contact",
      paragraphs: ["[COMPANY NAME], [POSTAL ADDRESS]. Email: [CONTACT EMAIL]."],
    },
  ],
};

export const TERMS: LegalPage = {
  title: "Terms of use",
  description: "The rules for using this website.",
  updated: "[EFFECTIVE DATE]",
  intro:
    "These terms apply to your use of this website, run by [COMPANY NAME]. By using the site, you agree to them.",
  sections: [
    {
      id: "use-of-the-site",
      title: "Using the site",
      paragraphs: [
        "You may use this website for lawful purposes only. Don't try to break, overload or gain unauthorised access to it.",
      ],
    },
    {
      id: "content",
      title: "Our content",
      paragraphs: [
        "The text, images and design on this site belong to [COMPANY NAME] or are used with permission. You may share links to it, but not copy it for commercial use without asking us.",
        "We work to keep the information accurate, but it is general information, not professional advice.",
      ],
    },
    {
      id: "liability",
      title: "Liability",
      paragraphs: [
        "We provide this website as it is. As far as the law allows, we are not responsible for losses caused by using it or by any interruption to it.",
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      paragraphs: ["We may update these terms. The date at the top shows when they last changed."],
    },
    {
      id: "law",
      title: "Governing law",
      paragraphs: ["These terms are governed by the laws of [COUNTRY]."],
    },
  ],
};
