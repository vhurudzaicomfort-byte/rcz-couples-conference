import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RCZ International Couples Conference 2027",
    short_name: "RCZ Conference",
    description:
      "Marriage enrichment conference for couples — 1–6 July 2027 at Great Zimbabwe.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1a3459",
    icons: [
      { src: "/icon.png", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/brand/seal-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
