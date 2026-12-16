import { connection } from "next/server";

import type { Metadata } from "next";

// Scaffold only. Site name, fonts, theme and metadata arrive in Phases 5, 6 and 10.
export const metadata: Metadata = {
  title: "[SITE NAME]",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Every page is rendered per request, so each gets the fresh CSP nonce from src/proxy.ts.
  // A prerendered page would carry no nonce and its scripts would be blocked. See docs/adr/0007.
  await connection();

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
