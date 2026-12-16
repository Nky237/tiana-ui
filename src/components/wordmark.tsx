import Link from "next/link";

import { SITE } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * The logo, linking home. Placeholder mark: replace the SVG with the site's logo. Drawn inline
 * with currentColor, so it follows the text colour in light and dark themes.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE.name} home`}
      className={cn("inline-flex min-h-11 items-center gap-2.5 font-bold", className)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0">
        <rect width="24" height="24" rx="6" fill="currentColor" />
        <path
          d="M7 8h10M12 8v9"
          stroke="var(--color-background)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-lg tracking-tight">{SITE.name}</span>
    </Link>
  );
}
