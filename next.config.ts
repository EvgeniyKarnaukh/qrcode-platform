import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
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
