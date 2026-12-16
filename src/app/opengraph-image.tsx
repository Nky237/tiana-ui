import { ImageResponse } from "next/og";

import { BRAND_COLOURS, BrandMark } from "@/components/brand-mark";
import { SITE } from "@/config/site";
import { OG_IMAGE_SIZE } from "@/lib/seo";

// The card shown when a link is shared (LinkedIn, WhatsApp, X, Slack). Made once at build
// time from the site name and tagline; every page uses it (see pageMetadata in src/lib/seo.ts).
// Uses the built-in font (one weight); load the site's font here for a branded card.
export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
        padding: 96,
        background: BRAND_COLOURS.background,
      }}
    >
      <BrandMark size={96} />
      <div style={{ fontSize: 80, color: BRAND_COLOURS.foreground }}>{SITE.name}</div>
      <div style={{ fontSize: 40, color: BRAND_COLOURS.muted }}>{SITE.tagline}</div>
    </div>,
    size,
  );
}
