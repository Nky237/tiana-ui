import { cn } from "@/lib/utils";

import type { ReactNode } from "react";

/**
 * The parts every form field shares: label, hint, error, and the aria wiring between them, so
 * screen readers read the hint and error with the control (WCAG 1.3.1, 3.3.1, 3.3.2).
 * Phase 7 adds React Hook Form fields built on these.
 */

/** Ids that tie a control to its hint and error. */
export function fieldIds(id: string) {
  return { hintId: `${id}-hint`, errorId: `${id}-error` };
}

/** The aria attributes a control needs: what describes it, and whether it's invalid. */
export function describedBy(id: string, { hint, error }: { hint?: unknown; error?: unknown }) {
  const { hintId, errorId } = fieldIds(id);
  const ids = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");
  return {
    "aria-describedby": ids === "" ? undefined : ids,
    "aria-invalid": error ? true : undefined,
  } as const;
}

/** The error under a field. role="alert", so screen readers announce it when it appears. */
export function FieldError({
  id,
  error,
  className,
}: {
  id: string;
  error?: string | undefined;
  className?: string;
}) {
  if (!error) return null;
  return (
    <p id={id} role="alert" className={cn("text-small font-semibold text-danger", className)}>
      {error}
    </p>
  );
}

type FieldWrapperProps = {
  /** The control's id; the label, hint and error are wired to it. */
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string | undefined;
  optional?: boolean;
  className?: string;
  children: ReactNode;
};

/** Label, control, hint and error, laid out the same way everywhere. */
export function FieldWrapper({
  id,
  label,
  hint,
  error,
  optional = false,
  className,
  children,
}: FieldWrapperProps) {
  const { hintId, errorId } = fieldIds(id);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-label">
        {label}
        {optional ? <span className="font-normal text-muted"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="text-small text-muted">
          {hint}
        </p>
      ) : null}
      {children}
      <FieldError id={errorId} error={error} />
    </div>
  );
}
