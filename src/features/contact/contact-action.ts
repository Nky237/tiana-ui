"use server";

import { headers } from "next/headers";

import { actionError, AppError, type ActionResult } from "@/lib/errors/app-error";
import { clientIp, createMemoryRateLimiter, enforceRateLimit } from "@/lib/security/rate-limit";
import { sendContactMessage } from "@/services/contact-service";
import { contactSchema } from "@/validations/contact";

/** 5 messages per 10 minutes per visitor. The Vercel Firewall rule is the first line (ADR 0012). */
const limiter = createMemoryRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

/**
 * Sends the contact form. Runs on the server: checks the input again, limits the rate, drops
 * spam, then calls the backend through the service. Never throws to the browser: it returns a
 * result with a safe error code (and field errors), so the form keeps what was typed.
 */
export async function submitContact(
  input: unknown,
  idempotencyKey: string,
): Promise<ActionResult<{ reference: string }>> {
  try {
    await enforceRateLimit(limiter, `contact:${clientIp(await headers())}`);

    const parsed = contactSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors = Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
      );
      throw new AppError("VALIDATION", "Contact form failed server checks.", { fieldErrors });
    }

    const { fullName, email, topic, message, website } = parsed.data;
    // A bot filled in the hidden field: look successful, send nothing.
    if (website !== "") return { ok: true, data: { reference: "C-RECEIVED" } };

    return {
      ok: true,
      data: await sendContactMessage({ fullName, email, topic, message }, idempotencyKey),
    };
  } catch (error) {
    // Expected outcomes (bad input, too many tries) aren't logged; anything else is, with the
    // full detail, which stays on the server. The browser gets only the safe code.
    if (!(error instanceof AppError && ["VALIDATION", "RATE_LIMITED"].includes(error.code))) {
      console.error("Contact form failed", error);
    }
    return actionError(error);
  }
}
