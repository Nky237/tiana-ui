import { cva, type VariantProps } from "class-variance-authority";

/**
 * The shared look of every text-like control (input, textarea, select trigger). Focus shows a
 * primary-coloured border and soft ring (red while in error); both stay visible above 3:1.
 */
export const fieldVariants = cva(
  "w-full rounded-control border bg-background text-foreground transition-[border-color,box-shadow] placeholder:text-muted focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      size: {
        md: "min-h-11 px-3.5 py-2.5",
        lg: "min-h-12 px-4 py-3",
      },
      hasError: {
        true: "border-danger focus-visible:ring-3 focus-visible:ring-danger/20",
        false:
          "border-border hover:border-muted focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/25",
      },
    },
    defaultVariants: { size: "md", hasError: false },
  },
);

export type FieldVariants = VariantProps<typeof fieldVariants>;
