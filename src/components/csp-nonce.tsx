"use client";

import { setNonce } from "get-nonce";
import { createContext, use, type ReactNode } from "react";
import { z } from "zod";

// Zod tests once whether it may compile validators with `new Function`. The CSP forbids that
// (no 'unsafe-eval'), so the test is blocked and Chrome records a CSP issue on every page.
// Jitless mode skips the test; validation works exactly the same.
z.config({ jitless: true });

const NonceContext = createContext<string | undefined>(undefined);

/**
 * Browser set-up our strict CSP needs. Hands this page's CSP nonce to the few libraries that add
 * a `<style>` tag while the page runs: Radix's scroll lock (menu sheet, dialogs, dropdowns) and
 * Radix Select. Without the nonce, the
 * CSP blocks those styles. The nonce is already in the page's HTML, so this reveals nothing new.
 * See docs/adr/0007.
 */
export function NonceProvider({ nonce, children }: { nonce: string; children: ReactNode }) {
  // The scroll lock reads the nonce from get-nonce. Only in the browser: on the server this
  // would be one shared value for every request.
  if (typeof window !== "undefined") setNonce(nonce);
  return <NonceContext value={nonce}>{children}</NonceContext>;
}

/** The page's CSP nonce, for a component that renders its own `<style>` tag. */
export function useNonce(): string | undefined {
  return use(NonceContext);
}
