import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const privateHeaders = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      // Keeps rep tokens out of the Referer header sent to any other site.
      { key: "Referrer-Policy", value: "no-referrer" },
    ];
    const headers = [
      { source: "/:path*", headers: securityHeaders },
      // Sales rep pages are private: never indexed, never leak their tokens.
      { source: "/r/:path*", headers: privateHeaders },
      { source: "/card/:path*", headers: privateHeaders },
      { source: "/connect/:path*", headers: privateHeaders },
      { source: "/connect", headers: privateHeaders },
      { source: "/admin/:path*", headers: [...privateHeaders, { key: "Cache-Control", value: "private, no-store" }] },
      { source: "/admin", headers: [...privateHeaders, { key: "Cache-Control", value: "private, no-store" }] },
    ];
    // Belt-and-braces: never let Vercel preview deployments be indexed.
    if (process.env.VERCEL_ENV === "preview") {
      headers.push({ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] });
    }
    return headers;
  },
};

export default nextConfig;
