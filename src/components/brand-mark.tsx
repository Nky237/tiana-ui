/**
 * The logo mark for generated images (link previews, app icon), which can't read CSS
 * variables. Keep these colours in step with the dark theme in src/app/globals.css and with
 * src/app/icon.svg; replace all three with the site's own logo.
 */
export const BRAND_COLOURS = {
  background: "#0b1120",
  foreground: "#e2e8f0",
  muted: "#94a3b8",
  primary: "#1d4ed8",
} as const;

/** `square` for app icons: phones round the corners themselves. */
export function BrandMark({ size, square = false }: { size: number; square?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <rect width="24" height="24" rx={square ? 0 : 6} fill={BRAND_COLOURS.primary} />
      <path d="M7 8h10M12 8v9" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
