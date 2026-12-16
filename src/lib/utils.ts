import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Our custom token names from globals.css. Without this, tailwind-merge reads `text-h2` as a
// colour and drops it when combined with `text-muted`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "h2", "h3", "body", "label", "small"],
      shadow: ["soft", "lifted"],
      radius: ["card", "control"],
    },
  },
});

/** Joins class names; a later Tailwind class overrides an earlier one of the same kind. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
