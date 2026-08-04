import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/providers"] },
    sitemap: "https://rcz-couples-conference.vercel.app/sitemap.xml",
  };
}
