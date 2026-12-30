import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Onest } from "next/font/google";
import { profile } from "@/content/profile";
import { openGraph, title } from "@/lib/metadata";
import { PALETTE } from "@/lib/palette";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Every page is static; fail the build if anything makes one render per request.
export const ensureStatic = "navigation";

const display = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--display",
});
const text = Onest({ subsets: ["latin"], variable: "--text" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: profile.bio,
  openGraph,
  // The words come from each page's own openGraph.
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: PALETTE.cobalt };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        {/* Its script is served by Vercel alone, so anywhere else it would only log a 404. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
