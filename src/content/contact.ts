/** Contact page copy. Placeholders in square brackets must be filled in before going live. */

export const CONTACT = {
  meta: {
    title: "Contact",
    description: "Send us a message and we'll reply within two working days.",
  },
  title: "Contact us",
  intro: "Send us a message and we'll reply within two working days.",
  details: {
    title: "Other ways to reach us",
    email: "[CONTACT EMAIL]",
    address: "[POSTAL ADDRESS]",
    hours: "Monday to Friday, 9am to 5pm",
  },
  form: {
    consent: "I agree that you can use these details to reply to my message.",
    submit: "Send message",
    sending: "Sending…",
    errorSummary: "Some details need fixing. Check the highlighted fields.",
    successTitle: "Thank you, your message is on its way",
    successText: "We'll reply to you by email within two working days.",
    reference: "Your reference",
  },
} as const;
