import type { MetadataRoute } from "next";

const BASE = "https://rcz-couples-conference.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/about",
    "/highlights",
    "/speakers",
    "/venue",
    "/packages",
    "/faq",
    "/register",
    "/login",
    "/design-system",
    "/privacy",
    "/terms",
    "/help",
  ];
  return routes.map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
