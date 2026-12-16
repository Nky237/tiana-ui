import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

import type { Route } from "next";
import type { LinkProps } from "next/link";
import type { ComponentProps } from "react";

/**
 * Buttons and button-styled links. 44px tall (WCAG 2.5.8 target size), a short colour change,
 * and no movement for people who prefer reduced motion.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
        secondary: "bg-primary-subtle text-primary hover:bg-surface",
        /** Quiet, with a border: Cancel, Back. */
        outline: "border border-border bg-background text-foreground hover:bg-surface",
        ghost: "text-foreground hover:bg-surface",
        /** Destructive actions only (Delete). */
        danger: "bg-danger text-danger-foreground hover:opacity-90",
        link: "h-auto px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        md: "h-11 px-5 text-base",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /**
     * Pass the button's look to its child, e.g. a Radix trigger. Never wrap a Next.js <Link>
     * this way: the merged refs re-render each other forever. Use ButtonLink for links.
     */
    asChild?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      // Default "button", so a button inside a form never submits it by accident.
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

type ButtonLinkProps = LinkProps<Route> &
  Omit<ComponentProps<"a">, keyof LinkProps<Route>> &
  VariantProps<typeof buttonVariants>;

/** A link that looks like a button. Typed: a link to a missing page fails the build. */
export function ButtonLink({ className, variant, size, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
