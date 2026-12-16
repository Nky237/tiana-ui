"use client";

import { SunMoon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { themeCookie, type Theme } from "@/lib/theme";

/** The theme showing right now: the saved choice, or the device setting. */
function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Switches between light and dark, and remembers it in a cookie so the server renders the
 * choice next time (no flash). It reads the page at click time instead of keeping React state,
 * so the server and browser always render the same button.
 */
export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Switch between light and dark theme"
      onClick={() => {
        const next: Theme = currentTheme() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        document.cookie = themeCookie(next);
      }}
    >
      <SunMoon aria-hidden="true" strokeWidth={1.75} />
    </Button>
  );
}
