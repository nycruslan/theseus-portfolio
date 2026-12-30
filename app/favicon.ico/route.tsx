import { ImageResponse } from "next/og";
import { BEAK, PALETTE } from "@/lib/palette";

// Browsers, feed readers and crawlers ask for /favicon.ico whatever the page links, so it answers
// with app/icon.svg's duck. A route, because a favicon.ico file would add a second icon link that
// some browsers prefer over the SVG.
export function GET() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex" }}>
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill={PALETTE.cobalt} />
        <ellipse cx="18" cy="21" rx="10" ry="7" fill={PALETTE.duck} />
        <circle cx="12" cy="12" r="6" fill={PALETTE.duck} />
        <ellipse cx="5.5" cy="13" rx="3" ry="1.6" fill={BEAK} />
        <circle cx="10" cy="11" r="1.1" fill={PALETTE.ink} />
      </svg>
    </div>,
    { width: 32, height: 32 },
  );
}
