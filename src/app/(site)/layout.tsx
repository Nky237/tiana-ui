import { SiteFooter } from "@/layout/site-footer";
import { SiteHeader } from "@/layout/site-header";

/** Public pages: header, the page, footer. Other areas (an account area, say) add their own frame. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
