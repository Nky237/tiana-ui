/** About page copy. Sample text: rewrite it. Placeholders in square brackets must be filled in. */

export const ABOUT = {
  meta: {
    title: "About",
    description: "Who we are, why we exist and the people behind [COMPANY NAME].",
  },
  title: "About [COMPANY NAME]",
  intro:
    "A short paragraph about why the company exists and who it serves. Keep it human and specific.",

  story: {
    title: "Our story",
    paragraphs: [
      "How it started: the problem you saw, and why you decided to solve it.",
      "Where you are now: what you have built, who you work with, and what you have learned.",
    ],
  },

  values: {
    title: "What we value",
    items: [
      { title: "Clarity", text: "Plain words, honest prices and no surprises." },
      { title: "Care", text: "We build for the people who will actually use it." },
      { title: "Craft", text: "Small details, done properly, add up to trust." },
    ],
  },

  team: {
    title: "The team",
    members: [
      { name: "[TEAM MEMBER NAME]", role: "[ROLE]" },
      { name: "[TEAM MEMBER NAME]", role: "[ROLE]" },
      { name: "[TEAM MEMBER NAME]", role: "[ROLE]" },
    ],
  },
} as const;
