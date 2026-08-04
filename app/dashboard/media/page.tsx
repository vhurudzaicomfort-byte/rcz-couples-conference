import { PlayCircle } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Media Centre" };

export default function MediaPage() {
  return (
    <ComingSoon
      title="Media Centre"
      description="Watch session replays, worship highlights, and speaker interviews."
      icon={PlayCircle}
      backHref="/dashboard"
      backLabel="Back to dashboard"
      points={[
        "On-demand replays of every plenary and workshop",
        "Curated worship and testimony highlight reels",
        "Downloadable audio for offline listening",
        "Save favourites to your personal playlist",
      ]}
    />
  );
}
