import { OfflineBanner } from "@/components/offline-banner";
import { QueryProvider } from "@/components/query-provider";
import { StatusBadge } from "@/features/status/status-badge";
import { SiteFooter } from "@/layout/site-footer";
import { SiteHeader } from "@/layout/site-header";

/** Public pages: header, the page, footer. Other areas (an account area, say) add their own frame. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      <SiteHeader />
      {children}
      {/* The footer is a layout piece and can't import features, so the badge is passed in. */}
      <SiteFooter status={<StatusBadge />} />
      <OfflineBanner />
    </QueryProvider>
  );
}
