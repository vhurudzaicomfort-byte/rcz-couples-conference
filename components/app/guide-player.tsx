"use client";

import { useRef, useState } from "react";
import { Play, Download, FileText, AlertCircle } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Guide } from "@/lib/guides";
import { cn } from "@/lib/utils";

const mmss = (ms: number) => {
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/**
 * Plays a guide, with its chapters and its deck beside it.
 *
 * Captions are on from the first frame rather than buried behind the
 * player's own menu. Most people watch this on a phone with the sound off,
 * or in a room where they cannot turn it up, and a tutorial nobody can
 * follow silently is a tutorial half the audience will not finish.
 */
export function GuidePlayer({ guide }: { guide: Guide }) {
  const video = useRef<HTMLVideoElement>(null);
  const [at, setAt] = useState(0);
  const [missing, setMissing] = useState(false);

  function seek(ms: number) {
    const el = video.current;
    if (!el) return;
    el.currentTime = ms / 1000;
    void el.play().catch(() => undefined);
  }

  const current = guide.chapters.reduce(
    (found, c, i) => (at >= c.startMs / 1000 ? i : found),
    0,
  );

  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-navy-100 p-5">
        <h2 className="text-lg font-bold text-navy-900">{guide.title}</h2>
        <p className="mt-1 text-sm text-navy-500">{guide.blurb}</p>
      </div>

      {missing ? (
        <div className="flex items-start gap-3 bg-orange-50 p-5 text-sm text-orange-900 dark:bg-orange-500/10 dark:text-orange-200">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            This recording has not been published yet. It will appear here
            once it has.
          </span>
        </div>
      ) : (
        <video
          ref={video}
          controls
          preload="metadata"
          playsInline
          onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
          onError={() => setMissing(true)}
          className="w-full bg-navy-950"
          // Browsers only honour this on same-origin tracks, which these are.
          crossOrigin="anonymous"
        >
          <source src={guide.video} type="video/mp4" />
          <track
            kind="captions"
            src={guide.captions}
            srcLang="en"
            label="English"
            default
          />
          Your browser cannot play this video. Download it instead.
        </video>
      )}

      {guide.chapters.length > 0 ? (
        <ol className="divide-y divide-navy-100 border-t border-navy-100">
          {guide.chapters.map((c, i) => (
            <li key={c.title}>
              <button
                type="button"
                onClick={() => seek(c.startMs)}
                className={cn(
                  "flex w-full items-center gap-3 px-5 py-3 text-left text-sm transition hover:bg-navy-50 dark:hover:bg-white/5",
                  i === current && at > 0
                    ? "bg-brand-50/60 dark:bg-brand-500/10"
                    : "",
                )}
              >
                <Play className="size-3.5 shrink-0 text-brand-600" aria-hidden />
                <span className="min-w-0 flex-1 font-medium text-navy-800">
                  {c.title}
                </span>
                <span className="font-mono text-xs text-navy-400">
                  {mmss(c.startMs)}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-navy-100 bg-navy-50/40 px-5 py-4 dark:bg-white/5">
        <span className="text-xs font-semibold uppercase tracking-wide text-navy-400">
          {guide.durationLabel}
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          {guide.deck ? (
            <a
              href={guide.deck}
              download
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <FileText className="size-4" aria-hidden /> PowerPoint
            </a>
          ) : null}
          <a
            href={guide.video}
            download
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <Download className="size-4" aria-hidden /> Download video
          </a>
        </div>
      </div>
    </Card>
  );
}

/** A guide with no recording yet still lists its deck. */
export function GuideList({ guides }: { guides: Guide[] }) {
  if (guides.length === 0) {
    return (
      <Card className="px-6 py-12 text-center">
        <FileText className="mx-auto size-8 text-navy-300" aria-hidden />
        <p className="mt-3 font-semibold text-navy-800">No guides yet</p>
      </Card>
    );
  }
  return (
    <div className="space-y-5">
      {guides.map((g) => (
        <GuidePlayer key={g.slug} guide={g} />
      ))}
    </div>
  );
}
