"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, User } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SCHEDULE } from "@/lib/conference";
import { cn } from "@/lib/utils";

const trackTone: Record<string, "brand" | "green" | "orange" | "navy" | "neutral"> = {
  Plenary: "brand",
  Workshops: "orange",
  Worship: "green",
  Prayer: "green",
  Outdoor: "navy",
  Fellowship: "orange",
  Celebration: "orange",
  General: "neutral",
};

export default function SchedulePage() {
  const [active, setActive] = useState(0);
  const day = SCHEDULE[active];

  return (
    <div>
      <PageHeader
        title="Conference Schedule"
        description="Three days of worship, teaching, and fellowship. Tap a day to see its sessions."
      />

      {/* Day tabs */}
      <div className="scroll-slim -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {SCHEDULE.map((d, i) => (
          <button
            key={d.day}
            onClick={() => setActive(i)}
            className={cn(
              "shrink-0 rounded-2xl border px-4 py-3 text-left transition-all",
              i === active
                ? "border-brand-300 bg-brand-50 shadow-soft"
                : "border-navy-100 bg-white hover:border-navy-200",
            )}
          >
            <p className={cn("text-xs font-bold uppercase tracking-wide", i === active ? "text-brand-700" : "text-navy-400")}>
              {d.day}
            </p>
            <p className={cn("text-sm font-bold", i === active ? "text-navy-900" : "text-navy-600")}>{d.date}</p>
          </button>
        ))}
      </div>

      <motion.div
        key={active}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mt-4"
      >
        <div className="mb-4 flex items-center gap-3">
          <Badge tone="brand">{day.theme}</Badge>
          <span className="text-sm text-navy-500">{day.sessions.length} sessions</span>
        </div>

        <Card className="p-2 sm:p-4">
          <ol className="relative">
            {day.sessions.map((s, i) => (
              <li key={i} className="relative flex gap-4 pb-6 last:pb-2">
                {/* timeline */}
                <div className="flex flex-col items-center">
                  <span className="z-10 mt-1 size-3 rounded-full bg-brand-500 ring-4 ring-brand-100" />
                  {i < day.sessions.length - 1 && <span className="w-px flex-1 bg-navy-100" />}
                </div>
                <div className="flex-1 rounded-xl border border-navy-100 bg-white p-4 transition-shadow hover:shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                      <Clock className="size-4 text-brand-600" /> {s.time}
                    </p>
                    {s.track && <Badge tone={trackTone[s.track] ?? "neutral"}>{s.track}</Badge>}
                  </div>
                  <p className="mt-1.5 font-bold text-navy-900">{s.title}</p>
                  {s.speaker && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-navy-500">
                      <User className="size-3.5" /> {s.speaker}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </motion.div>
    </div>
  );
}
