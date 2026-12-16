import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

import type { ComponentProps } from "react";

/** Every card on the site comes from here, so a card's look changes in one place. */
const cardVariants = cva("flex flex-col gap-4 rounded-card border p-6", {
  variants: {
    variant: {
      default: "border-border bg-surface-raised shadow-soft",
      /** Flat and quieter: for grids of short items. */
      muted: "border-border bg-surface",
    },
  },
  defaultVariants: { variant: "default" },
});

type CardProps = ComponentProps<"div"> & VariantProps<typeof cardVariants>;

export function Card({ className, variant, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant }), className)} {...props} />;
}

/** A real heading (h3), so screen-reader users can jump from card to card. */
export function CardTitle({ className, children, ...props }: ComponentProps<"h3">) {
  return (
    <h3 className={cn("text-h3", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-muted", className)} {...props} />;
}
