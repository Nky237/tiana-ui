import { Inter } from "next/font/google";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";

import { NonceProvider } from "@/components/csp-nonce";
import { env } from "@/config/env";
import { siteMetadata } from "@/lib/seo";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";

import type { Metadata } from "next";

import "./globals.css";

// Downloaded at build time and served from our own domain: no request to Google from the
// visitor's browser (privacy, and CSP font-src 'self'), and no layout shift while it loads.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Site-wide defaults; each page adds its own with pageMetadata() (src/lib/seo.ts).
export const metadata: Metadata = siteMetadata(env.SITE_URL, env.APP_ENV);

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Every page is rendered per request, so each gets the fresh CSP nonce from src/proxy.ts.
  // A prerendered page would carry no nonce and its scripts would be blocked. See docs/adr/0007.
  await connection();
  // The visitor's light/dark choice, applied before anything is sent: no flash, no script.
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  // Set by src/proxy.ts on every page request.
  const nonce = (await headers()).get("x-nonce") ?? "";

  return (
    <html lang="en" data-theme={theme} className={inter.variable}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-control bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <NonceProvider nonce={nonce}>{children}</NonceProvider>
      </body>
    </html>
  );
}
