import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Off: with it, a build that starts from an earlier cache kept the old globals.css (live on 28 Dec 2026).
    turbopackFileSystemCacheForBuild: false,
  },
  cacheComponents: true,
  // Baseline security headers on every response (L-11). No full CSP here: hosted code pages set
  // their own strict CSP; this one only forbids framing, so no page can be clickjacked.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
      {
        // Not on /qr/: a config header replaces the route's own, and scanned pages need their strict CSP
        // (which forbids framing too).
        source: "/:path((?!qr/).*)",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }],
      },
    ];
  },
  // Old qrcodeforfree.com page names, so links and bookmarks keep landing on the right page.
  async redirects() {
    return [
      { source: "/free-qr-code-generator", destination: "/", permanent: true },
      { source: "/dynamic-qr-code-one-time-payment", destination: "/dynamic-qr-code", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
