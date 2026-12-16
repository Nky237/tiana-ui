import "server-only";

import { z } from "zod";

import { backend } from "@/services/backend";
import type { ContactValues } from "@/validations/contact";

/** What the backend needs: no consent flag or spam trap, nothing it doesn't use. */
export type ContactRequest = Pick<ContactValues, "fullName" | "email" | "topic" | "message">;

const ContactReceipt = z.object({ reference: z.string() });

/**
 * Sends a contact message. The idempotency key makes a retry safe: if the first attempt reached
 * the backend but its answer was lost, the backend sees the same key and doesn't send twice.
 */
export async function sendContactMessage(
  request: ContactRequest,
  idempotencyKey: string,
): Promise<z.infer<typeof ContactReceipt>> {
  return backend.post("/contact", { schema: ContactReceipt, body: request, idempotencyKey });
}
