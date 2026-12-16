import { ImageResponse } from "next/og";

import { BrandMark } from "@/components/brand-mark";

// iPhones and iPads need a PNG for the home-screen icon; made once at build time.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<BrandMark size={180} square />, size);
}
