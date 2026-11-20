import type { Metadata } from "next";

// Scaffold only. Site name, fonts, theme and metadata arrive in Phases 5, 6 and 10.
export const metadata: Metadata = {
  title: "[SITE NAME]",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
