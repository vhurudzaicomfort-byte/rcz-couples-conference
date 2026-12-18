import type { NextConfig } from "next";

// All photography is stored in /public (see scripts/fetch-photos.mjs), so no
// remote image hosts need allowing.
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // The worker must never be served stale, or a fix ships and the
        // phones that already installed the app keep running the old one.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
