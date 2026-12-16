import { fieldVariants, type FieldVariants } from "@/components/form/variant";
import { cn } from "@/lib/utils";

import type { ComponentProps } from "react";

/** Plain styled controls. Inside forms, wrap them in FieldWrapper for the label and errors. */

type InputProps = Omit<ComponentProps<"input">, "size"> & FieldVariants;

export function Input({ className, size, hasError, ...props }: InputProps) {
  return <input className={cn(fieldVariants({ size, hasError }), className)} {...props} />;
}

type TextareaProps = ComponentProps<"textarea"> & Pick<FieldVariants, "hasError">;

export function Textarea({ className, hasError, rows = 5, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={cn(fieldVariants({ hasError }), "resize-y", className)}
      {...props}
    />
  );
}

type CheckboxProps = Omit<ComponentProps<"input">, "type">;

/**
 * The browser's own checkbox, in the brand colour: keyboard, focus and screen-reader support
 * come for free. 20px box inside a 44px tap area is the label's job (see FieldWrapper usage).
 */
export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      className={cn("size-5 shrink-0 cursor-pointer accent-primary", className)}
      {...props}
    />
  );
}
