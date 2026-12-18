import type { MetadataRoute } from "next";

import { CONFERENCE } from "@/lib/conference";

export default function manifest(): MetadataRoute.Manifest {
  return {
    // A stable id, so a later change of start_url does not read to the
    // browser as a different app and strand everyone's installed copy.
    id: "/?app=1",
    name: `${CONFERENCE.shortName} Couples Conference ${CONFERENCE.edition}`,
    short_name: "RCI Couples",
    description: `Marriage enrichment conference for couples — ${CONFERENCE.dateLabel} at ${CONFERENCE.venue}, ${CONFERENCE.venueRegion}.`,
    // The query mark is how the installed app is told apart from a browser
    // tab in analytics, and it keeps the launch on the home page.
    start_url: "/?app=1",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#142943",
    categories: ["lifestyle", "education", "events"],
    lang: "en-ZW",
    dir: "ltr",
    icons: [
      { src: "/icon.png", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Android crops an icon to its launcher's shape. The "any" icons above
      // are full-bleed and would lose their edges, so these carry the same
      // mark inside the safe zone with a plate behind it.
      {
        src: "/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "My ticket",
        short_name: "Ticket",
        url: "/dashboard/ticket",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Register a couple",
        short_name: "Register",
        url: "/register",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        // /programme does not exist; the venue page is the one couples
        // actually ask for. A shortcut to a 404 is worse than no shortcut.
        name: "Venue & directions",
        short_name: "Venue",
        url: "/venue",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
