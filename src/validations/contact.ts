import { z } from "zod";

/**
 * Contact form rules. React Hook Form checks them in the browser (instant feedback) and the
 * Server Action checks them again on the server (never trust the browser).
 */

export const TOPICS = ["General question", "Sales", "Support", "Press", "Other"] as const;

export const MESSAGE_MAX = 2000;

// Each field accepts what the form holds while typing (strings, a boolean), with the rules
// checked by refine, so the form's type can be inferred from this one schema.
export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(100, "Keep it under 100 characters."),
  email: z.email("Enter an email address like name@example.com."),
  topic: z
    .string()
    .refine((value) => (TOPICS as readonly string[]).includes(value), "Choose a topic."),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(MESSAGE_MAX, `Keep it under ${String(MESSAGE_MAX)} characters.`),
  consent: z.boolean().refine((agreed) => agreed, "Tick the box so we can reply to you."),
  /**
   * Spam trap: hidden from people and screen readers; bots fill it in. Any value is accepted
   * here (so bots get no hint); the Server Action quietly drops filled-in submissions.
   */
  website: z.string(),
});

export type ContactValues = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactValues;

export const CONTACT_DEFAULTS: ContactValues = {
  fullName: "",
  email: "",
  topic: "",
  message: "",
  consent: false,
  website: "",
};
