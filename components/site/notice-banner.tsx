import { AlertCircle } from "lucide-react";
import { text } from "@/lib/db/content";

/**
 * A site-wide notice, set by the committee.
 *
 * Renders nothing at all when empty, which is the normal state — an empty
 * strip at the top of every page would be worse than no feature. Its only
 * job is the Sunday afternoon when a date moves and every couple needs to
 * know before they next open the site.
 */
export async function NoticeBanner() {
  const notice = await text("notice.banner");
  if (!notice.trim()) return null;

  return (
    <div className="theme-fixed bg-brand-600 text-white">
      <div className="container-page flex items-start gap-3 py-2.5 text-sm font-medium">
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
        <p>{notice}</p>
      </div>
    </div>
  );
}
