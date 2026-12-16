"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  CheckboxField,
  SelectField,
  TextareaField,
  TextField,
} from "@/components/form/form-fields";
import { Button } from "@/components/ui/button";
import { CONTACT } from "@/content/contact";
import { submitContact } from "@/features/contact/contact-action";
import { ERROR_MESSAGES } from "@/lib/constants/error-messages";
import {
  CONTACT_DEFAULTS,
  contactSchema,
  MESSAGE_MAX,
  TOPICS,
  type ContactField,
  type ContactValues,
} from "@/validations/contact";

/**
 * The contact form. Checks input as you go (same rules as the server), sends it with a Server
 * Action, and shows the server's field errors on the right fields. If sending fails, or you're
 * offline, everything you typed stays, so you can simply try again.
 */
export function ContactForm() {
  const [reference, setReference] = useState<string | null>(null);
  // One key per message: retrying after a lost answer can't send it twice (ADR 0011).
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<ContactValues>({
    defaultValues: CONTACT_DEFAULTS,
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await submitContact(values, idempotencyKey);
      if (result.ok) {
        setReference(result.data.reference);
        setIdempotencyKey(crypto.randomUUID());
        return;
      }
      const { code, fieldErrors } = result.error;
      if (fieldErrors) {
        for (const [field, message] of Object.entries(fieldErrors)) {
          setError(field as ContactField, { message }, { shouldFocus: true });
        }
      }
      setError("root", { message: ERROR_MESSAGES[code] });
    } catch {
      // The action itself couldn't be reached: offline, or the network dropped.
      setError("root", { message: ERROR_MESSAGES[navigator.onLine ? "NETWORK" : "OFFLINE"] });
    }
  });

  if (reference !== null) {
    return (
      <div
        role="status"
        className="flex flex-col gap-3 rounded-card border border-border bg-surface p-8"
      >
        <CheckCircle2 aria-hidden="true" className="size-8 text-success" strokeWidth={1.75} />
        <h2 className="text-h3">{CONTACT.form.successTitle}</h2>
        <p className="text-muted">{CONTACT.form.successText}</p>
        <p className="text-small">
          {CONTACT.form.reference}: <span className="font-mono font-semibold">{reference}</span>
        </p>
      </div>
    );
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="flex flex-col gap-6">
      {isSubmitted && hasErrors ? (
        <p
          role="alert"
          className="rounded-control bg-danger-subtle px-4 py-3 font-semibold text-danger"
        >
          {errors.root?.message ?? CONTACT.form.errorSummary}
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          control={control}
          name="fullName"
          id="contact-name"
          label="Full name"
          autoComplete="name"
        />
        <TextField
          control={control}
          name="email"
          id="contact-email"
          label="Email"
          type="email"
          autoComplete="email"
        />
      </div>

      <SelectField
        control={control}
        name="topic"
        id="contact-topic"
        label="Topic"
        options={TOPICS}
        placeholder="Choose a topic"
      />

      <TextareaField
        control={control}
        name="message"
        id="contact-message"
        label="Message"
        maxLength={MESSAGE_MAX}
      />

      {/* Spam trap: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <TextField
          control={control}
          name="website"
          id="contact-website"
          label="Website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <CheckboxField
        control={control}
        name="consent"
        id="contact-consent"
        label={CONTACT.form.consent}
      />

      <Button type="submit" size="lg" disabled={isSubmitting} className="self-start">
        {isSubmitting ? CONTACT.form.sending : CONTACT.form.submit}
      </Button>
    </form>
  );
}
