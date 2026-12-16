"use client";

import { useController, type Control, type FieldValues, type Path } from "react-hook-form";

import {
  describedBy,
  FieldError,
  FieldWrapper,
  fieldIds,
} from "@/components/form/field-primitives";
import { Checkbox, Input, Textarea } from "@/components/form/inputs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/form/select";

import type { ComponentProps, ReactNode } from "react";

/**
 * Form fields connected to React Hook Form: each shows its label, hint and error and wires them
 * for screen readers. Field values are destructured once, because the React Compiler's lint
 * treats `field.x` reads as ref reads during render.
 */

type BaseProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  hint?: ReactNode;
  optional?: boolean;
  /** Defaults to the field name. */
  id?: string;
};

type TextFieldProps<T extends FieldValues> = BaseProps<T> &
  Omit<ComponentProps<"input">, "name" | "id" | "value" | "defaultValue" | "size">;

export function TextField<T extends FieldValues>({
  name,
  control,
  label,
  hint,
  optional = false,
  id = name,
  ...inputProps
}: TextFieldProps<T>) {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });
  return (
    <FieldWrapper id={id} label={label} hint={hint} error={error?.message} optional={optional}>
      <Input
        {...inputProps}
        id={id}
        ref={ref}
        name={fieldName}
        value={typeof value === "string" ? value : ""}
        onChange={onChange}
        onBlur={onBlur}
        hasError={Boolean(error)}
        {...describedBy(id, { hint, error })}
      />
    </FieldWrapper>
  );
}

type TextareaFieldProps<T extends FieldValues> = BaseProps<T> &
  Omit<ComponentProps<"textarea">, "name" | "id" | "value" | "defaultValue">;

export function TextareaField<T extends FieldValues>({
  name,
  control,
  label,
  hint,
  optional = false,
  id = name,
  ...textareaProps
}: TextareaFieldProps<T>) {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });
  return (
    <FieldWrapper id={id} label={label} hint={hint} error={error?.message} optional={optional}>
      <Textarea
        {...textareaProps}
        id={id}
        ref={ref}
        name={fieldName}
        value={typeof value === "string" ? value : ""}
        onChange={onChange}
        onBlur={onBlur}
        hasError={Boolean(error)}
        {...describedBy(id, { hint, error })}
      />
    </FieldWrapper>
  );
}

type SelectFieldProps<T extends FieldValues> = BaseProps<T> & {
  options: readonly string[];
  placeholder: string;
};

export function SelectField<T extends FieldValues>({
  name,
  control,
  label,
  hint,
  optional = false,
  id = name,
  options,
  placeholder,
}: SelectFieldProps<T>) {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });
  return (
    <FieldWrapper id={id} label={label} hint={hint} error={error?.message} optional={optional}>
      <Select
        name={fieldName}
        value={typeof value === "string" ? value : ""}
        onValueChange={onChange}
        // Radix reports closing, not blur: treat it as leaving the field.
        onOpenChange={(open) => {
          if (!open) onBlur();
        }}
      >
        <SelectTrigger
          ref={ref}
          id={id}
          hasError={Boolean(error)}
          {...describedBy(id, { hint, error })}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldWrapper>
  );
}

type CheckboxFieldProps<T extends FieldValues> = Omit<BaseProps<T>, "optional" | "hint"> & {
  /** Rich labels (e.g. with a link) are allowed. */
  label: ReactNode;
};

/** A checkbox with its label to the right; the whole row is the tap target. */
export function CheckboxField<T extends FieldValues>({
  name,
  control,
  label,
  id = name,
}: CheckboxFieldProps<T>) {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });
  const { errorId } = fieldIds(id);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-h-11 items-start gap-3 py-1">
        <Checkbox
          id={id}
          ref={ref}
          name={fieldName}
          checked={value === true}
          onChange={(event) => {
            onChange(event.target.checked);
          }}
          onBlur={onBlur}
          className="mt-0.5"
          {...describedBy(id, { error })}
        />
        <label htmlFor={id}>{label}</label>
      </div>
      <FieldError id={errorId} error={error?.message} />
    </div>
  );
}
