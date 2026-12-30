import type { NextConfig } from "next";
import { STUDIO_ORIGINS } from "./lib/site";

// Inline scripts stay allowed: Next's static pages carry them, and nonces would make every page
// render per request. The Studio is the one other site that may frame this one.
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  `frame-ancestors 'self' ${STUDIO_ORIGINS.join(" ")}`,
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

// Pages the redesign retired. Their links are public, so they lead somewhere: the crew's record to the
// crew, the rest home.
const crewRecord = ["/crew", "/log", "/log/:n", "/sprints"];
const retired = [
  "/trials",
  "/trials/:window",
  // From the portfolio before that one. The Studio's domain still sends its old links here.
  "/bridge",
  "/foundry",
  "/garden",
  "/substrate",
  "/work/the-bridge",
  "/admin/:path*",
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Neither is used once the site is built, and both bloat its functions: `sharp` comes with
  // next/og, and the home page counts the sprint notes while it builds.
  outputFileTracingExcludes: {
    "/**": [
      "node_modules/.pnpm/@img+sharp*/**",
      "node_modules/.pnpm/sharp@*/**",
      ".crew/**",
    ],
  },
  async redirects() {
    return [
      // The Studio's résumé link.
      { source: "/read", destination: "/#career", permanent: true },
      ...crewRecord.map((source) => ({
        source,
        destination: "/#crew",
        permanent: true,
      })),
      ...retired.map((source) => ({
        source,
        destination: "/",
        permanent: true,
      })),
    ];
  },
  async headers() {
    // `next dev` needs eval, which the policy forbids.
    return process.env.NODE_ENV === "production"
      ? [{ source: "/:path*", headers: securityHeaders }]
      : [];
  },
};

export default nextConfig;
